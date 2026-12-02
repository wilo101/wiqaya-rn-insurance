import {
  addMonthsISO, daysUntil, filterHospitals, hospitalOpenNow, level, money, nextStatuses, parseISO, parseMoney, points, toNextLevel, totalDue, validateClaim, openClaims,
} from '../src/logic';
import {HOSPITALS, seedState} from '../src/seed';

const NOW = new Date(2026, 11, 7, 20, 0);

test('money parses and formats in minor units', () => {
  expect(parseMoney('450')).toBe(45000);
  expect(parseMoney('450.5')).toBe(45050);
  expect(parseMoney('1,5')).toBe(150);
  expect(parseMoney('0')).toBeNull();
  expect(parseMoney('-3')).toBeNull();
  expect(parseMoney('12.345')).toBeNull();
  expect(parseMoney('abc')).toBeNull();
  expect(money(216450)).toBe('2,164.50');
  expect(money(5)).toBe('0.05');
  expect(money(100000000)).toBe('1,000,000.00');
});

test('dates: strict parsing, days until, month roll that clamps to month end', () => {
  expect(parseISO('2026-02-30')).toBeNull();
  expect(parseISO('2026-12-07')).not.toBeNull();
  expect(parseISO('07/12/2026')).toBeNull();
  expect(daysUntil('2027-01-03', NOW)).toBe(27);
  expect(daysUntil('2026-12-07', NOW)).toBe(0);
  expect(daysUntil('2026-12-01', NOW)).toBe(-6);
  expect(addMonthsISO('2026-01-31', 1)).toBe('2026-02-28');
  expect(addMonthsISO('2026-12-15', 1)).toBe('2027-01-15');
});

test('claim validation rejects bad type, date, future date and amount', () => {
  const ok = {type: 'Dental', date: '2026-12-01', amount: '120', note: ''};
  expect(validateClaim(ok, NOW)).toEqual({amountMinor: 12000, date: '2026-12-01'});
  expect(validateClaim({...ok, type: 'x'}, NOW)).toHaveProperty('error');
  expect(validateClaim({...ok, date: 'nope'}, NOW)).toHaveProperty('error');
  expect(validateClaim({...ok, date: '2026-12-08'}, NOW)).toHaveProperty('error');
  expect(validateClaim({...ok, date: '2026-12-07'}, NOW)).toHaveProperty('amountMinor');
  expect(validateClaim({...ok, amount: '0'}, NOW)).toHaveProperty('error');
});

test('claim status moves only forward, by user action', () => {
  expect(nextStatuses('draft')).toEqual(['submitted']);
  expect(nextStatuses('submitted')).toEqual(['settled', 'declined']);
  expect(nextStatuses('settled')).toEqual([]);
  expect(nextStatuses('declined')).toEqual([]);
});

test('seed: totals and open claims', () => {
  const s = seedState(NOW);
  expect(totalDue(s)).toBe(216450);
  expect(openClaims(s).length).toBe(2);
  expect(s.premiums.map(p => daysUntil(p.due, NOW))).toEqual([27, 33, 41]);
});

test('hospital hours and filters', () => {
  const dental = HOSPITALS.find(h => h.id === 'h2')!;
  expect(hospitalOpenNow(dental, new Date(2026, 11, 7, 20, 59))).toBe(true);
  expect(hospitalOpenNow(dental, new Date(2026, 11, 7, 21, 0))).toBe(false);
  expect(hospitalOpenNow(dental, new Date(2026, 11, 7, 8, 59))).toBe(false);
  expect(hospitalOpenNow(HOSPITALS[0], new Date(2026, 11, 7, 3, 0))).toBe(true);
  expect(filterHospitals(HOSPITALS, 'dental', null).map(h => h.id)).toEqual(['h2']);
  expect(filterHospitals(HOSPITALS, '', 'General & Primary Care').length).toBe(2);
  expect(filterHospitals(HOSPITALS, 'zzz', null)).toEqual([]);
});

test('rewards points and levels', () => {
  const s = seedState(NOW);
  expect(points(s)).toBe(0);
  s.goals[0].doneOn = ['2026-12-06', '2026-12-07'];
  s.goals[3].doneOn = ['2026-12-07'];
  expect(points(s)).toBe(35);
  expect(level(0)).toBe('Bronze');
  expect(level(120)).toBe('Silver');
  expect(level(300)).toBe('Gold');
  expect(toNextLevel(100)).toBe(20);
  expect(toNextLevel(300)).toBe(0);
});
