import React, {useState} from 'react';
import {Dimensions, ImageBackground, ScrollView, Text, TextInput, View} from 'react-native';
import {ART, ICON} from './assets';
import {
  CLAIM_STATUS_LABEL, CLAIM_TYPES, ClaimStatus, daysUntil, level, money, nextStatuses, openClaims, points, prettyDate, toNextLevel, totalDue, upcomingPremiums, iso,
} from './logic';
import {EVENTS} from './seed';
import {useApp} from './store';
import {C, F, R} from './theme';
import {Avatar, Card, Chip, DarkButton, DarkFade, Header, Icon, Input, Notice, Photo, RoundButton, Rise, Section, Tag, Tap, T} from './ui';

export type Go = (n: string, p?: any) => void;
export const W = () => Dimensions.get('window').width;

const dueText = (d: number) => (d < 0 ? `Overdue by ${-d} days` : d === 0 ? 'Due today' : d === 1 ? 'Due tomorrow' : `Due in ${d} days`);

export function Home({go}: {go: Go}) {
  const {state, now} = useApp();
  const claims = openClaims(state).length;
  const prem = upcomingPremiums(state);
  const next = prem[0];
  const tele = state.teleRequests[0];
  const doc = tele && require('./seed').DOCTORS.find((d: any) => d.id === tele.doctorId);
  return (
    <ScrollView contentContainerStyle={{paddingBottom: 130}} showsVerticalScrollIndicator={false}>
      <View style={{margin: 12, marginBottom: 0}}>
        <ImageBackground source={ART.header} style={{borderRadius: 36, overflow: 'hidden', paddingTop: 44, paddingHorizontal: 14, paddingBottom: 14}} imageStyle={{borderRadius: 36}}>
          <Text style={{fontFamily: F.r, color: '#fff', textAlign: 'center', fontSize: 15}}>Good to see you</Text>
          <Text accessibilityRole="header" style={{fontFamily: F.m, color: '#fff', textAlign: 'center', fontSize: 31, letterSpacing: -0.6, marginTop: 4}}>{state.member.name}</Text>
          <Tap onPress={() => go('claims')} accessibilityRole="button" accessibilityLabel="Open claims" style={{marginTop: 34, flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.32)', borderRadius: 999, padding: 6, paddingRight: 18, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.55)'}}>
            <View style={{width: 42, height: 42, borderRadius: 14, backgroundColor: '#E8803F', alignItems: 'center', justifyContent: 'center'}}>
              <Text style={{fontFamily: F.s, color: '#fff', fontSize: 17}} testID="claims-count">{claims}</Text>
            </View>
            <Text style={{fontFamily: F.m, color: C.ink, fontSize: 14.5, flex: 1, marginLeft: 12}}>{claims === 1 ? '1 claim is being reviewed' : `${claims} claims are being reviewed`}</Text>
            <Icon name="chev" size={16} color={C.ink} />
          </Tap>
          <Card style={{marginTop: 12, padding: 0, overflow: 'hidden'}}>
            <View style={{padding: 22, paddingBottom: 18, flexDirection: 'row', justifyContent: 'space-between'}}>
              <View style={{flex: 1}}>
                <Text style={[T.h3, {fontSize: 19}]} testID="premium-count">{prem.length} {prem.length === 1 ? 'premium' : 'premiums'} coming up</Text>
                <View style={{flexDirection: 'row', alignItems: 'center', marginTop: 10}}>
                  <Icon name="clock" size={15} color={C.grey} />
                  <Text style={[T.small, {marginLeft: 7}]}>{next ? dueText(daysUntil(next.due, now)) : 'Nothing due'}</Text>
                </View>
              </View>
              <View style={{width: 64, height: 68, backgroundColor: '#F1F0EF', borderTopLeftRadius: 8, borderTopRightRadius: 8, padding: 10, justifyContent: 'center'}}>
                {[0, 1, 2].map(i => <View key={i} style={{height: 4, borderRadius: 2, backgroundColor: '#E2E0DF', marginVertical: 4, width: i === 2 ? '55%' : '100%'}} />)}
              </View>
            </View>
            <View style={{borderTopWidth: 1, borderTopColor: C.line, padding: 14, paddingLeft: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'}}>
              <Text style={[T.body, {fontFamily: F.m}]} testID="total-due">EGP {money(totalDue(state))}</Text>
              <DarkButton label="Pay premiums" onPress={() => go('premiums')} />
            </View>
          </Card>
        </ImageBackground>
      </View>

      <Rise delay={220} style={{paddingHorizontal: 22}}>
        <Section title="Services" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginHorizontal: -22}} contentContainerStyle={{paddingHorizontal: 22}}>
          <Chip label="Payment" icon="wallet" onPress={() => go('premiums')} />
          <Chip label="Statements" icon="download" onPress={() => go('statements')} />
          <Chip label="Hospitals" icon="clinic" onPress={() => go('hospitals')} />
          <Chip label="Teleconsult" icon="video" onPress={() => go('tele')} />
          <Chip label="Claims" icon="doc" onPress={() => go('claims')} />
          <Chip label="Rewards" icon="star" onPress={() => go('rewards')} />
        </ScrollView>

        <Section title="Events" right={<Tap onPress={() => go('events')}><Text style={T.small}>See all</Text></Tap>} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginHorizontal: -22}} contentContainerStyle={{paddingHorizontal: 22}}>
          {EVENTS.map(e => (
            <Tap key={e.id} onPress={() => go('event', e.id)} accessibilityRole="button" accessibilityLabel={e.title} style={{width: 210, height: 235, borderRadius: 28, overflow: 'hidden', marginRight: 14}}>
              <Photo k={e.photo} />
              <DarkFade h={140} />
              <View style={{position: 'absolute', top: 12, left: 12}}><Tag text={e.tag} tone="white" /></View>
              <Text style={{position: 'absolute', left: 16, right: 16, bottom: 16, fontFamily: F.m, color: '#fff', fontSize: 15, lineHeight: 20}}>{e.title}</Text>
            </Tap>
          ))}
        </ScrollView>

        <Section title="Member cards" />
        <Tap onPress={() => go('ecard')} accessibilityRole="button" accessibilityLabel="Open e-card">
          <ImageBackground source={ART.ecard} style={{height: 170, borderRadius: 28, overflow: 'hidden', padding: 18}} imageStyle={{borderRadius: 28}}>
            <Text style={{fontFamily: F.m, color: '#fff', fontSize: 20, alignSelf: 'flex-end', letterSpacing: 0.5}}>{state.policies[0].number}</Text>
            <View style={{flex: 1}} />
            <View style={{flexDirection: 'row', alignItems: 'center'}}>
              <Avatar name={state.member.name} size={48} />
              <View style={{marginLeft: 14}}>
                <Text style={{fontFamily: F.m, color: '#fff', fontSize: 15}}>{state.member.name}</Text>
                <Text style={{fontFamily: F.r, color: 'rgba(255,255,255,0.8)', fontSize: 12}}>{state.member.tier}</Text>
              </View>
            </View>
          </ImageBackground>
        </Tap>

        <Section title="Last video visit" />
        <View style={{backgroundColor: '#E1E0DF', borderRadius: 28, padding: 18}}>
          {tele ? (
            <>
              <View style={{flexDirection: 'row', alignItems: 'center'}}>
                <Avatar name={doc.name.replace('Dr. ', '')} size={52} />
                <View style={{marginLeft: 14, flex: 1}}>
                  <Text style={T.h3}>{doc.name}</Text>
                  <View style={{flexDirection: 'row', alignItems: 'center', marginTop: 6}}>
                    <Tag text="Request" />
                    <View style={{backgroundColor: '#fff', borderRadius: 999, paddingHorizontal: 11, paddingVertical: 5, marginLeft: 8}}>
                      <Text style={T.tiny}>{prettyDate(tele.date)}, {tele.time}</Text>
                    </View>
                  </View>
                </View>
              </View>
              <View style={{height: 1, backgroundColor: '#CFCDCC', marginVertical: 14}} />
              <Text style={[T.small, {color: C.ink}]}>Request saved on this phone. It has not been sent to any doctor or clinic.</Text>
            </>
          ) : (
            <>
              <Text style={T.h3}>No teleconsult requests yet</Text>
              <Text style={[T.small, {marginVertical: 8}]}>Pick a doctor and a time. The request is saved on this phone only.</Text>
              <DarkButton label="Request a teleconsult" onPress={() => go('tele')} style={{alignSelf: 'flex-start'}} />
            </>
          )}
        </View>
      </Rise>
    </ScrollView>
  );
}

export function Premiums({go, back}: {go: Go; back: () => void}) {
  const {state, now, recordPayment, payPremium, gatewayLabel} = useApp();
  const [done, setDone] = useState<string | null>(null);
  const [fail, setFail] = useState<string | null>(null);
  return (
    <View style={{flex: 1}}>
      <Header title="Premiums" onBack={back} />
      <ScrollView contentContainerStyle={{padding: 20, paddingBottom: 60}}>
        {upcomingPremiums(state).map(p => {
          const pol = state.policies.find(x => x.id === p.policyId)!;
          const d = daysUntil(p.due, now);
          return (
            <Card key={p.id} style={{padding: 20, marginBottom: 14}}>
              <View style={{flexDirection: 'row', justifyContent: 'space-between'}}>
                <View style={{flex: 1}}>
                  <Tag text={pol.kind} tone="grey" />
                  <Text style={[T.h3, {marginTop: 10}]}>{pol.name}</Text>
                  <Text style={[T.small, {marginTop: 4}]}>{pol.number}</Text>
                </View>
                <Text style={[T.h3, {fontSize: 18}]}>EGP {money(p.amountMinor)}</Text>
              </View>
              <View style={{flexDirection: 'row', alignItems: 'center', marginTop: 14}}>
                <Icon name="clock" size={15} color={C.grey} />
                <Text style={[T.small, {marginLeft: 7, color: d < 0 ? C.accent : C.grey}]}>{dueText(d)}  ·  {prettyDate(p.due)}</Text>
              </View>
              <DarkButton label="Pay with test gateway" icon="check" onPress={async () => {const r = await payPremium(p.id); if (r.ok) {setFail(null); setDone(pol.name + ' (test gateway, no real charge)');} else {setDone(null); setFail(r.message);}}} style={{marginTop: 16}} />
              <DarkButton label="Record a payment I made" icon="check" onPress={() => {recordPayment(p.id); setDone(pol.name);}} style={{marginTop: 8}} />
            </Card>
          );
        })}
        {fail && <Notice text={fail} />}
        {done && <Notice text={`Payment recorded for ${done} and the next due date moved forward one month.`} />}
        <Notice text={`${gatewayLabel}. Payments here run through a sample gateway only.`} />
        <Notice text="This app does not charge a card or move money. Pay your insurer in their own channel, then record it here as a note for yourself. Amounts are sample data." />
        <DarkButton label="Payment history" icon="download" onPress={() => go('statements')} style={{marginTop: 8}} />
      </ScrollView>
    </View>
  );
}

export function Statements({back}: {back: () => void}) {
  const {state} = useApp();
  const rows = state.premiums.flatMap(p => p.paid.map(x => ({...x, id: p.id + x.on, policy: state.policies.find(q => q.id === p.policyId)!.name}))).sort((a, b) => b.on.localeCompare(a.on));
  return (
    <View style={{flex: 1}}>
      <Header title="Payment history" onBack={back} />
      <ScrollView contentContainerStyle={{padding: 20}}>
        {rows.length === 0 && <Notice text="No payments recorded yet. Record one from the Premiums screen." />}
        {rows.map(r => (
          <Card key={r.id} style={{padding: 18, marginBottom: 12, flexDirection: 'row', justifyContent: 'space-between'}}>
            <View>
              <Text style={T.h3}>{r.policy}</Text>
              <Text style={[T.small, {marginTop: 4}]}>Recorded {prettyDate(r.on)}</Text>
            </View>
            <Text style={T.h3}>EGP {money(r.amountMinor)}</Text>
          </Card>
        ))}
        {rows.length > 0 && <Notice text="Entries are your own notes. They are not receipts from an insurer." />}
      </ScrollView>
    </View>
  );
}

const statusTone = (s: ClaimStatus) => (s === 'draft' ? 'grey' : s === 'submitted' ? 'peach' : s === 'settled' ? 'white' : 'rose');

export function Claims({go}: {go: Go}) {
  const {state} = useApp();
  return (
    <View style={{flex: 1}}>
      <Header title="Claims" right={<DarkButton label="New claim" icon="plus" onPress={() => go('newClaim')} />} />
      <ScrollView contentContainerStyle={{padding: 20, paddingBottom: 130}}>
        <Notice text="Claims here are notes kept on this phone. Nothing is sent to an insurer; you move the status yourself after you act on it elsewhere." />
        {state.claims.length === 0 && <Text style={[T.body, {marginTop: 20}]}>No claims yet. Tap New claim to add one.</Text>}
        {state.claims.map((c, ci) => (
          <Rise key={c.id} delay={Math.min(ci, 6) * 70}><Tap onPress={() => go('claim', c.id)} accessibilityRole="button" accessibilityLabel={`Claim ${c.type}`}>
            <Card style={{padding: 18, marginTop: 12}}>
              <View style={{flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center'}}>
                <Tag text={CLAIM_STATUS_LABEL[c.status]} tone={statusTone(c.status) as any} />
                <Text style={T.h3}>EGP {money(c.amountMinor)}</Text>
              </View>
              <Text style={[T.h3, {marginTop: 12}]}>{c.type}</Text>
              <Text style={[T.small, {marginTop: 3}]}>{prettyDate(c.date)}{c.sample ? '  ·  sample' : ''}</Text>
              {!!c.note && <Text style={[T.body, {marginTop: 8, color: C.brown}]}>{c.note}</Text>}
            </Card>
          </Tap></Rise>
        ))}
      </ScrollView>
    </View>
  );
}

export function NewClaim({back}: {back: () => void}) {
  const {state, now, addClaim} = useApp();
  const [policyId, setPolicy] = useState(state.policies[0].id);
  const [type, setType] = useState<string>('Consultation');
  const [date, setDate] = useState(iso(now));
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [err, setErr] = useState<string | null>(null);
  return (
    <View style={{flex: 1}}>
      <Header title="New claim" onBack={back} />
      <ScrollView contentContainerStyle={{padding: 20, paddingBottom: 60}} keyboardShouldPersistTaps="handled">
        <Text style={[T.small, {marginLeft: 4, marginBottom: 8}]}>Policy</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginBottom: 16}}>
          {state.policies.map(p => <Chip key={p.id} label={p.name} active={policyId === p.id} onPress={() => {setPolicy(p.id); setErr(null);}} />)}
        </ScrollView>
        <Text style={[T.small, {marginLeft: 4, marginBottom: 8}]}>Type</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginBottom: 16}}>
          {CLAIM_TYPES.map(t => <Chip key={t} label={t} active={type === t} onPress={() => {setType(t); setErr(null);}} />)}
        </ScrollView>
        <Input label="Expense date (YYYY-MM-DD)" value={date} onChangeText={v => {setDate(v); setErr(null);}} placeholder="2026-12-07" testID="claim-date" />
        <Input label="Amount (EGP)" value={amount} onChangeText={v => {setAmount(v); setErr(null);}} keyboardType="decimal-pad" placeholder="450" testID="claim-amount" />
        <Input label="Note" value={note} onChangeText={setNote} placeholder="What was it for?" testID="claim-note" />
        {err && <Text style={{fontFamily: F.m, color: C.accent, marginBottom: 10, marginLeft: 4}} testID="claim-error">{err}</Text>}
        <DarkButton label="Save claim as draft" icon="check" onPress={() => {const e = addClaim({policyId, type, date, amount, note}); if (e) setErr(e); else back();}} />
      </ScrollView>
    </View>
  );
}

export function ClaimDetail({id, back}: {id: string; back: () => void}) {
  const {state, setClaimStatus, deleteClaim} = useApp();
  const c = state.claims.find(x => x.id === id);
  if (!c) return <View style={{flex: 1}}><Header title="Claim" onBack={back} /></View>;
  const pol = state.policies.find(p => p.id === c.policyId)!;
  const actions: Record<string, string> = {submitted: 'I submitted it to my insurer', settled: 'My insurer paid it out', declined: 'My insurer declined it'};
  return (
    <View style={{flex: 1}}>
      <Header title="Claim" onBack={back} />
      <ScrollView contentContainerStyle={{padding: 20, paddingBottom: 60}}>
        <Card style={{padding: 22}}>
          <Tag text={CLAIM_STATUS_LABEL[c.status]} tone={statusTone(c.status) as any} />
          <Text style={[T.h1, {marginTop: 14}]}>EGP {money(c.amountMinor)}</Text>
          <Text style={[T.h3, {marginTop: 8}]}>{c.type}</Text>
          <Text style={[T.small, {marginTop: 4}]}>{pol.name}  ·  {pol.number}</Text>
          <Text style={[T.small, {marginTop: 4}]}>Expense date {prettyDate(c.date)}  ·  added {prettyDate(c.created)}</Text>
          {!!c.note && <Text style={[T.body, {marginTop: 12}]}>{c.note}</Text>}
        </Card>
        <Notice text="Recorded on this phone only. Nothing is sent to an insurer. The status changes only when you tap it." />
        {nextStatuses(c.status).map(s => <DarkButton key={s} label={actions[s]} onPress={() => setClaimStatus(c.id, s)} style={{marginTop: 10}} />)}
        <Tap onPress={() => {deleteClaim(c.id); back();}} accessibilityRole="button" accessibilityLabel="Delete claim" style={{alignSelf: 'center', marginTop: 24, padding: 10}}>
          <Text style={{fontFamily: F.m, color: C.accent}}>Delete this claim</Text>
        </Tap>
      </ScrollView>
    </View>
  );
}

export function Rewards() {
  const {state, toggleGoal, now} = useApp();
  const p = points(state);
  const today = iso(now);
  const lv = level(p);
  const nx = toNextLevel(p);
  return (
    <View style={{flex: 1}}>
      <Header title="Rewards" />
      <ScrollView contentContainerStyle={{padding: 20, paddingBottom: 130}}>
        <ImageBackground source={ART.ecard} style={{borderRadius: 30, padding: 22, overflow: 'hidden'}} imageStyle={{borderRadius: 30}}>
          <Text style={{fontFamily: F.r, color: 'rgba(255,255,255,0.85)', fontSize: 13}}>Wellness points</Text>
          <Text style={{fontFamily: F.m, color: '#fff', fontSize: 54, letterSpacing: -1.5}} testID="points">{p}</Text>
          <Text style={{fontFamily: F.m, color: '#fff', fontSize: 15}}>{lv} level{nx > 0 ? `  ·  ${nx} to next` : ''}</Text>
        </ImageBackground>
        <Section title="Today" />
        {state.goals.map(g => {
          const on = g.doneOn.includes(today);
          return (
            <Tap key={g.id} onPress={() => toggleGoal(g.id)} accessibilityRole="checkbox" accessibilityState={{checked: on}} accessibilityLabel={g.label}>
              <Card style={{padding: 16, marginBottom: 10, flexDirection: 'row', alignItems: 'center'}}>
                <View style={{width: 34, height: 34, borderRadius: 17, backgroundColor: on ? C.ink : '#F0EFEE', alignItems: 'center', justifyContent: 'center'}}>
                  {on && <Icon name="check" size={16} color="#fff" />}
                </View>
                <Text style={[T.h3, {flex: 1, marginLeft: 14, fontSize: 15.5}]}>{g.label}</Text>
                <Tag text={`+${g.points}`} />
              </Card>
            </Tap>
          );
        })}
        <Notice text="Points are a personal checklist stored on this phone. They are not tied to any insurer reward programme and cannot be redeemed." />
      </ScrollView>
    </View>
  );
}

export function More({go}: {go: Go}) {
  const {state, setName, reset} = useApp();
  const [name, setN] = useState(state.member.name);
  const [sure, setSure] = useState(false);
  const Row = ({label, icon, to}: {label: string; icon: keyof typeof ICON; to: string}) => (
    <Tap onPress={() => go(to)} accessibilityRole="button" accessibilityLabel={label}>
      <Card style={{padding: 16, marginBottom: 10, flexDirection: 'row', alignItems: 'center'}}>
        <Icon name={icon} size={20} />
        <Text style={[T.h3, {flex: 1, marginLeft: 14, fontSize: 15.5}]}>{label}</Text>
        <Icon name="chev" size={14} color={C.grey} />
      </Card>
    </Tap>
  );
  return (
    <View style={{flex: 1}}>
      <Header title="More" />
      <ScrollView contentContainerStyle={{padding: 20, paddingBottom: 130}} keyboardShouldPersistTaps="handled">
        <Card style={{padding: 18, flexDirection: 'row', alignItems: 'center', marginBottom: 14}}>
          <Avatar name={state.member.name} size={56} />
          <View style={{flex: 1, marginLeft: 14}}>
            <TextInput value={name} onChangeText={setN} onEndEditing={() => setName(name)} accessibilityLabel="Member name" style={[T.h3, {padding: 0}]} />
            <Text style={T.small}>{state.member.tier} member (sample)</Text>
          </View>
        </Card>
        <Row label="e-Card" icon="doc" to="ecard" />
        <Row label="Premiums" icon="wallet" to="premiums" />
        <Row label="Payment history" icon="download" to="statements" />
        <Row label="Hospitals" icon="clinic" to="hospitals" />
        <Row label="Teleconsult" icon="video" to="tele" />
        <Row label="Events" icon="star" to="events" />
        <Row label="About, credits and limits" icon="heart" to="about" />
        {sure ? (
          <View style={{marginTop: 8}}>
            <Notice text="This replaces everything on this phone with the sample data again." />
            <DarkButton label="Yes, reset sample data" onPress={() => {reset(); setSure(false); setN('Layla Hassan');}} />
          </View>
        ) : (
          <Tap onPress={() => setSure(true)} accessibilityRole="button" accessibilityLabel="Reset sample data" style={{alignSelf: 'center', padding: 14}}>
            <Text style={{fontFamily: F.m, color: C.accent}}>Reset sample data</Text>
          </Tap>
        )}
      </ScrollView>
    </View>
  );
}
