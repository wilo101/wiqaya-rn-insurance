// Pure logic: dates, money, premium, claims, hospitals, rewards. No UI.
export type ClaimStatus = 'draft' | 'submitted' | 'settled' | 'declined';
export const CLAIM_STATUS_LABEL: Record<ClaimStatus, string> = {
  draft: 'Draft',
  submitted: 'Marked as submitted',
  settled: 'Marked as paid out',
  declined: 'Marked as declined',
};
export const CLAIM_TYPES = ['Consultation', 'Medication', 'Lab test', 'Dental', 'Other'] as const;

export type Policy = {id: string; name: string; kind: string; number: string};
export type Premium = {id: string; policyId: string; amountMinor: number; due: string; paid: {on: string; amountMinor: number; ref?: string}[]};
export type Claim = {id: string; policyId: string; type: string; date: string; amountMinor: number; note: string; status: ClaimStatus; created: string; sample?: boolean};
export type TeleRequest = {id: string; doctorId: string; date: string; time: string; reason: string; created: string};
export type State = {
  v: 1;
  member: {name: string; tier: string};
  policies: Policy[];
  premiums: Premium[];
  claims: Claim[];
  teleRequests: TeleRequest[];
  favorites: string[];
  goals: {id: string; label: string; points: number; doneOn: string[]}[];
};

export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const parseISO = (s: string) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s.trim());
  if (!m) return null;
  const d = new Date(+m[1], +m[2] - 1, +m[3]);
  return d.getFullYear() === +m[1] && d.getMonth() === +m[2] - 1 && d.getDate() === +m[3] ? d : null;
};
export const dayOnly = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const addMonthsISO = (s: string, n: number) => {
  const d = parseISO(s)!;
  const day = d.getDate();
  const t = new Date(d.getFullYear(), d.getMonth() + n, 1);
  const last = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate();
  return iso(new Date(t.getFullYear(), t.getMonth(), Math.min(day, last)));
};
export const daysUntil = (dueISO: string, now: Date) =>
  Math.round((dayOnly(parseISO(dueISO)!).getTime() - dayOnly(now).getTime()) / 86400000);

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const prettyDate = (s: string) => {
  const d = parseISO(s);
  return d ? `${MON[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}` : s;
};

/** Minor units (piastres) to "2,164.50". */
export function money(minor: number): string {
  const neg = minor < 0;
  const a = Math.abs(minor);
  const whole = String(Math.floor(a / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `${neg ? '-' : ''}${whole}.${String(a % 100).padStart(2, '0')}`;
}
/** "12.5" -> 1250. null when invalid or not positive. */
export function parseMoney(s: string): number | null {
  const t = s.trim().replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return null;
  const [w, f = ''] = t.split('.');
  const v = parseInt(w, 10) * 100 + parseInt(f.padEnd(2, '0') || '0', 10);
  return v > 0 ? v : null;
}

export const upcomingPremiums = (s: State) => [...s.premiums].sort((a, b) => a.due.localeCompare(b.due));
export const totalDue = (s: State) => s.premiums.reduce((a, p) => a + p.amountMinor, 0);
export const openClaims = (s: State) => s.claims.filter(c => c.status === 'draft' || c.status === 'submitted');

export function validateClaim(input: {type: string; date: string; amount: string; note: string}, now: Date) {
  if (!CLAIM_TYPES.includes(input.type as any)) return {error: 'Pick a claim type.'};
  const d = parseISO(input.date);
  if (!d) return {error: 'Date must look like 2026-12-07.'};
  if (dayOnly(d) > dayOnly(now)) return {error: 'The expense date cannot be in the future.'};
  const amountMinor = parseMoney(input.amount);
  if (amountMinor === null) return {error: 'Enter the amount like 450 or 450.50.'};
  return {amountMinor, date: iso(d)};
}

/** Allowed manual status moves. The app never contacts an insurer; the user records what happened. */
export const nextStatuses = (s: ClaimStatus): ClaimStatus[] =>
  s === 'draft' ? ['submitted'] : s === 'submitted' ? ['settled', 'declined'] : [];

export type Hospital = {id: string; name: string; category: string; address: string; distance: string; open: string; close: string; photo: string};
export const hospitalOpenNow = (h: Hospital, now: Date) => {
  const t = now.getHours() * 60 + now.getMinutes();
  const m = (x: string) => parseInt(x.slice(0, 2), 10) * 60 + parseInt(x.slice(3), 10);
  return t >= m(h.open) && t < m(h.close);
};
export const filterHospitals = (hs: Hospital[], q: string, cat: string | null) =>
  hs.filter(h => (!cat || h.category === cat) && (!q.trim() || (h.name + ' ' + h.category).toLowerCase().includes(q.trim().toLowerCase())));

export const points = (s: State) => s.goals.reduce((a, g) => a + g.points * g.doneOn.length, 0);
export const level = (p: number) => (p >= 300 ? 'Gold' : p >= 120 ? 'Silver' : 'Bronze');
export const toNextLevel = (p: number) => (p >= 300 ? 0 : p >= 120 ? 300 - p : 120 - p);

export const timeSlots = ['09:00', '10:30', '12:00', '14:30', '16:00', '18:30'];
export const initials = (n: string) => n.split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');
