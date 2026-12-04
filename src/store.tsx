import AsyncStorage from '@react-native-async-storage/async-storage';
import {Platform} from 'react-native';
import React, {createContext, useCallback, useContext, useEffect, useMemo, useRef, useState} from 'react';
import {Provider as ReduxProvider, useSelector} from 'react-redux';
import {makeStore} from './redux';
import {ChargeResult, PaymentGateway, TestGateway} from './gateway';
import {sqliteStorage} from './db';
import {openNativeDb} from './dbDriver';
import {
  addMonthsISO, Claim, ClaimStatus, daysUntil, iso, nextStatuses, State, TeleRequest, validateClaim,
} from './logic';
import {seedState} from './seed';

const KEY = 'wiqaya.v1';

export type Api = {
  state: State;
  now: Date;
  addClaim: (i: {policyId: string; type: string; date: string; amount: string; note: string}) => string | null;
  setClaimStatus: (id: string, s: ClaimStatus) => void;
  deleteClaim: (id: string) => void;
  recordPayment: (premiumId: string) => void;
  payPremium: (premiumId: string) => Promise<ChargeResult>;
  gatewayLabel: string;
  requestTele: (i: {doctorId: string; date: string; time: string; reason: string}) => string | null;
  deleteTele: (id: string) => void;
  toggleFavorite: (id: string) => void;
  toggleGoal: (id: string) => void;
  setName: (n: string) => void;
  reset: () => void;
};

const Ctx = createContext<Api>(null as any);
export const useApp = () => useContext(Ctx);

type Store = {getItem: (k: string) => Promise<string | null>; setItem: (k: string, v: string) => Promise<void>};
const nativeStore = (): Store => { try { return sqliteStorage(openNativeDb()); } catch { return AsyncStorage as unknown as Store; } };

export function Provider({children, clock, storage, gateway}: {children: React.ReactNode; clock?: () => Date; storage?: Store; gateway?: PaymentGateway}) {
  const rs = useMemo(() => makeStore(), []);
  return <ReduxProvider store={rs.store}><Inner rs={rs} clock={clock} storage={storage} gateway={gateway}>{children}</Inner></ReduxProvider>;
}

function Inner({children, clock, storage: storageProp, gateway, rs}: {children: React.ReactNode; clock?: () => Date; storage?: Store; gateway?: PaymentGateway; rs: ReturnType<typeof makeStore>}) {
  // Native: SQLite. Web preview only: AsyncStorage.
  const storage = useMemo(() => storageProp ?? (Platform.OS === 'web' ? (AsyncStorage as unknown as Store) : nativeStore()), [storageProp]);
  const getNow = useRef(clock ?? (() => new Date())).current;
  const gw = useRef<PaymentGateway>(gateway ?? new TestGateway());
  const state = useSelector((x: {data: State | null}) => x.data);
  const setState = useCallback((n: State) => { rs.store.dispatch(rs.actions.replace(n)); }, [rs]);
  const [id, setId] = useState(0);

  useEffect(() => {
    storage.getItem(KEY).then(raw => {
      let s: State | null = null;
      try {
        s = raw ? JSON.parse(raw) : null;
      } catch {
        s = null;
      }
      setState(s && s.v === 1 ? s : seedState(getNow()));
    });
  }, [storage, getNow]);

  const commit = useCallback(
    (f: (s: State) => State) => {
      const n = f(rs.store.getState().data!);
      setState(n);
      storage.setItem(KEY, JSON.stringify(n)).catch(() => {});
    },
    [storage, rs, setState],
  );
  const uid = (p: string) => `${p}${getNow().getTime()}-${id + Math.random().toString(36).slice(2, 6)}`;

  const api = useMemo<Api | null>(() => {
    if (!state) return null;
    return {
      state,
      now: getNow(),
      addClaim: i => {
        const v = validateClaim(i, getNow());
        if ('error' in v) return v.error ?? 'Invalid claim.';
        if (!state.policies.some(p => p.id === i.policyId)) return 'Pick a policy.';
        const c: Claim = {id: uid('c'), policyId: i.policyId, type: i.type, date: v.date!, amountMinor: v.amountMinor!, note: i.note.trim(), status: 'draft', created: iso(getNow())};
        setId(x => x + 1);
        commit(s => ({...s, claims: [c, ...s.claims]}));
        return null;
      },
      setClaimStatus: (cid, st) =>
        commit(s => ({...s, claims: s.claims.map(c => (c.id === cid && nextStatuses(c.status).includes(st) ? {...c, status: st} : c))})),
      deleteClaim: cid => commit(s => ({...s, claims: s.claims.filter(c => c.id !== cid)})),
      recordPayment: pid =>
        commit(s => ({
          ...s,
          premiums: s.premiums.map(p =>
            p.id === pid ? {...p, paid: [{on: iso(getNow()), amountMinor: p.amountMinor}, ...p.paid], due: addMonthsISO(p.due, 1)} : p,
          ),
        })),
      gatewayLabel: gw.current.label,
      payPremium: async pid => {
        const p = state.premiums.find(x => x.id === pid);
        if (!p) return {ok: false, code: 'declined', message: 'Premium not found.'} as ChargeResult;
        const r = await gw.current.charge({amountMinor: p.amountMinor, methodId: 'sample', idempotencyKey: `${pid}-${p.due}-${p.paid.length}`});
        if (r.ok) commit(s => ({...s, premiums: s.premiums.map(q => (q.id === pid ? {...q, paid: [{on: iso(getNow()), amountMinor: q.amountMinor, ref: (r as {ref: string}).ref}, ...q.paid], due: addMonthsISO(q.due, 1)} : q))}));
        return r;
      },
      requestTele: i => {
        if (!i.doctorId) return 'Pick a doctor.';
        if (!i.date || !i.time) return 'Pick a day and a time.';
        if (i.reason.trim().length < 3) return 'Add a short reason.';
        const r: TeleRequest = {id: uid('t'), ...i, reason: i.reason.trim(), created: iso(getNow())};
        setId(x => x + 1);
        commit(s => ({...s, teleRequests: [r, ...s.teleRequests]}));
        return null;
      },
      deleteTele: tid => commit(s => ({...s, teleRequests: s.teleRequests.filter(t => t.id !== tid)})),
      toggleFavorite: hid => commit(s => ({...s, favorites: s.favorites.includes(hid) ? s.favorites.filter(x => x !== hid) : [...s.favorites, hid]})),
      toggleGoal: gid =>
        commit(s => {
          const today = iso(getNow());
          return {...s, goals: s.goals.map(g => (g.id === gid ? {...g, doneOn: g.doneOn.includes(today) ? g.doneOn.filter(d => d !== today) : [...g.doneOn, today]} : g))};
        }),
      setName: n => commit(s => ({...s, member: {...s.member, name: n.trim() || s.member.name}})),
      reset: () => commit(() => seedState(getNow())),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, commit, getNow]);

  if (!api) return null;
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}
export {daysUntil};
