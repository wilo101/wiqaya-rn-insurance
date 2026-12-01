// SQLite persistence. Premiums, payments, claims and teleconsult requests are real tables; the rest is key/value rows.
// The native module is required lazily so Jest can inject Node SQLite. The SQLite file is not encrypted.
type P = (string | number | null)[];
export type SqlDb = {run(sql: string, params?: P): void; all(sql: string, params?: P): Record<string, any>[]};
export type Storage = {getItem: (k: string) => Promise<string | null>; setItem: (k: string, v: string) => Promise<void>};

export function openNativeDb(): SqlDb {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const {open} = require('@op-engineering/op-sqlite');
  const db = open({name: 'wiqaya.db'});
  return {run: (sql, p) => { db.executeSync(sql, p); }, all: (sql, p) => (db.executeSync(sql, p).rows ?? []) as Record<string, any>[]};
}
const SCHEMA = [
  'CREATE TABLE IF NOT EXISTS premium (pos INTEGER PRIMARY KEY, id TEXT NOT NULL, policy_id TEXT NOT NULL, amount_minor INTEGER NOT NULL, due TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS premium_paid (premium_id TEXT NOT NULL, pos INTEGER NOT NULL, paid_on TEXT NOT NULL, amount_minor INTEGER NOT NULL, ref TEXT)',
  'CREATE TABLE IF NOT EXISTS claim (pos INTEGER PRIMARY KEY, id TEXT NOT NULL, body TEXT NOT NULL, status TEXT NOT NULL, amount_minor INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS tele (pos INTEGER PRIMARY KEY, id TEXT NOT NULL, body TEXT NOT NULL)',
  'CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT NOT NULL)',
];
const KV = ['v', 'member', 'policies', 'favorites', 'goals'];

export function sqliteStorage(db: SqlDb): Storage {
  SCHEMA.forEach(s => db.run(s));
  return {
    async getItem() {
      const kv = db.all('SELECT k, v FROM kv');
      if (kv.length === 0) return null;
      const o: Record<string, any> = {};
      kv.forEach(r => { o[r.k] = JSON.parse(String(r.v)); });
      o.premiums = db.all('SELECT id,policy_id,amount_minor,due FROM premium ORDER BY pos').map(r => ({
        id: r.id, policyId: r.policy_id, amountMinor: Number(r.amount_minor), due: r.due,
        paid: db.all('SELECT paid_on,amount_minor,ref FROM premium_paid WHERE premium_id = ? ORDER BY pos', [r.id]).map(x => (x.ref === null ? {on: x.paid_on, amountMinor: Number(x.amount_minor)} : {on: x.paid_on, amountMinor: Number(x.amount_minor), ref: x.ref})),
      }));
      o.claims = db.all('SELECT body FROM claim ORDER BY pos').map(r => JSON.parse(String(r.body)));
      o.teleRequests = db.all('SELECT body FROM tele ORDER BY pos').map(r => JSON.parse(String(r.body)));
      return JSON.stringify(o);
    },
    async setItem(_k, value) {
      const d = JSON.parse(value);
      db.run('BEGIN');
      try {
        ['premium', 'premium_paid', 'claim', 'tele', 'kv'].forEach(t => db.run('DELETE FROM ' + t));
        d.premiums.forEach((p: any, i: number) => {
          db.run('INSERT INTO premium (pos,id,policy_id,amount_minor,due) VALUES (?,?,?,?,?)', [i, p.id, p.policyId, p.amountMinor, p.due]);
          p.paid.forEach((x: any, j: number) => db.run('INSERT INTO premium_paid (premium_id,pos,paid_on,amount_minor,ref) VALUES (?,?,?,?,?)', [p.id, j, x.on, x.amountMinor, x.ref ?? null]));
        });
        d.claims.forEach((c: any, i: number) => db.run('INSERT INTO claim (pos,id,body,status,amount_minor) VALUES (?,?,?,?,?)', [i, c.id, JSON.stringify(c), c.status, c.amountMinor]));
        d.teleRequests.forEach((t: any, i: number) => db.run('INSERT INTO tele (pos,id,body) VALUES (?,?,?)', [i, t.id, JSON.stringify(t)]));
        KV.forEach(k => db.run('INSERT INTO kv (k,v) VALUES (?,?)', [k, JSON.stringify(d[k] === undefined ? null : d[k])]));
        db.run('COMMIT');
      } catch (e) { db.run('ROLLBACK'); throw e; }
    },
  };
}
