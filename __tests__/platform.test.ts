import {DatabaseSync} from 'node:sqlite';
import {sqliteStorage, SqlDb} from '../src/db';
import {TestGateway} from '../src/gateway';
import {makeStore} from '../src/redux';
import {seedState} from '../src/seed';

const nodeDb = (): SqlDb => {
  const d = new DatabaseSync(':memory:');
  return {run: (sql, p = []) => { d.prepare(sql).run(...p); }, all: (sql, p = []) => d.prepare(sql).all(...p) as any[]};
};
const json = (x: unknown) => JSON.parse(JSON.stringify(x));
const NOW = new Date(2026, 11, 7, 20, 0);
const withPayment = () => { const s = seedState(NOW); s.premiums[0].paid = [{on: '2026-12-07', amountMinor: s.premiums[0].amountMinor, ref: 'test_x'}, ...s.premiums[0].paid]; return s; };

test('sqlite storage round-trips seeded state and a gateway payment through real tables', async () => {
  const db = nodeDb(); const st = sqliteStorage(db);
  expect(await st.getItem('k')).toBeNull();
  const s = withPayment();
  await st.setItem('k', JSON.stringify(s));
  expect(db.all('SELECT count(*) AS n FROM premium')[0].n).toBe(s.premiums.length);
  expect(db.all("SELECT count(*) AS n FROM premium_paid WHERE ref = 'test_x'")[0].n).toBe(1);
  expect(json(JSON.parse((await st.getItem('k'))!))).toEqual(json(s));
});
test('a failed write rolls back', async () => {
  const db = nodeDb(); const st = sqliteStorage(db); const s: any = withPayment();
  await st.setItem('k', JSON.stringify(s));
  await expect(st.setItem('k', JSON.stringify({...s, claims: [{id: 'x'}]}))).rejects.toBeTruthy();
  expect(db.all('SELECT count(*) AS n FROM premium')[0].n).toBe(s.premiums.length);
});
test('test gateway approves, declines .13, limits and is idempotent', async () => {
  const g = new TestGateway();
  const a = await g.charge({amountMinor: 2500, methodId: 's', idempotencyKey: 'a'});
  expect(a).toEqual({ok: true, ref: 'test_a'});
  expect(await g.charge({amountMinor: 1013, methodId: 's', idempotencyKey: 'b'})).toMatchObject({ok: false, code: 'declined'});
  expect(await g.charge({amountMinor: 600000, methodId: 's', idempotencyKey: 'c'})).toMatchObject({ok: false, code: 'limit'});
  expect(await g.charge({amountMinor: 1, methodId: 's', idempotencyKey: 'a'})).toEqual(a);
});
test('redux store replaces state through a dispatched action', () => {
  const {store, actions} = makeStore();
  expect(store.getState().data).toBeNull();
  store.dispatch(actions.replace(seedState(NOW)));
  expect(store.getState().data!.premiums.length).toBeGreaterThan(0);
});
