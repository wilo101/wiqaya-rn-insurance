import React from 'react';
import TestRenderer, {act} from 'react-test-renderer';
import {Shell} from '../App';
import {Provider} from '../src/store';

const NOW = new Date(2026, 11, 7, 20, 0);
const makeStorage = (init: Record<string, string> = {}) => {
  const mem = {...init};
  return {mem, getItem: async (k: string) => mem[k] ?? null, setItem: async (k: string, v: string) => {mem[k] = v;}} as any;
};

async function mount(storage = makeStorage()) {
  let r!: TestRenderer.ReactTestRenderer;
  await act(async () => {
    r = TestRenderer.create(<Provider clock={() => NOW} storage={storage}><Shell /></Provider>);
  });
  await act(async () => {});
  return {r, storage};
}
const press = async (r: TestRenderer.ReactTestRenderer, label: string) => {
  const n = r.root.findAll(x => x.props.accessibilityLabel === label && typeof x.props.onPress === 'function')[0];
  if (!n) throw new Error('no pressable ' + label);
  await act(async () => n.props.onPress());
};
const type = async (r: TestRenderer.ReactTestRenderer, id: string, text: string) => {
  const n = r.root.findAll(x => x.props.testID === id && typeof x.props.onChangeText === 'function')[0];
  await act(async () => n.props.onChangeText(text));
};
const textOf = (r: TestRenderer.ReactTestRenderer) => JSON.stringify(r.toJSON());
const byId = (r: TestRenderer.ReactTestRenderer, id: string) => r.root.findAll(x => x.props.testID === id)[0]?.props.children;

test('home shows sample member, two open claims and three premiums', async () => {
  const {r} = await mount();
  expect(textOf(r)).toContain('Layla Hassan');
  expect(String(byId(r, 'claims-count'))).toBe('2');
  expect(textOf(r)).toContain('2,164.50');
  expect(textOf(r)).toContain('Due in 27 days');
});

test('new claim: bad input shows an error and saves nothing; fixing it clears the error and saves', async () => {
  const {r, storage} = await mount();
  await press(r, 'Claims');
  await press(r, 'New claim');
  await type(r, 'claim-amount', 'abc');
  await press(r, 'Save claim as draft');
  expect(textOf(r)).toContain('Enter the amount');
  await type(r, 'claim-amount', '450.50');
  expect(textOf(r)).not.toContain('Enter the amount');
  await type(r, 'claim-date', '2027-01-01');
  await press(r, 'Save claim as draft');
  expect(textOf(r)).toContain('cannot be in the future');
  await type(r, 'claim-date', '2026-12-06');
  await press(r, 'Save claim as draft');
  expect(textOf(r)).toContain('450.50');
  const saved = JSON.parse(storage.mem['wiqaya.v1']);
  expect(saved.claims.length).toBe(3);
  expect(saved.claims[0].amountMinor).toBe(45050);
  expect(saved.claims[0].status).toBe('draft');
});

test('claim status is moved only by tapping, and survives a reload', async () => {
  const {r, storage} = await mount();
  await press(r, 'Claims');
  await press(r, 'Claim Dental');
  expect(textOf(r)).toContain('Nothing is sent to an insurer');
  await press(r, 'I submitted it to my insurer');
  expect(JSON.parse(storage.mem['wiqaya.v1']).claims.find((c: any) => c.id === 'c2').status).toBe('submitted');
  const again = await mount(storage);
  await press(again.r, 'Claims');
  expect(textOf(again.r)).not.toContain('"Draft"');
});

test('record payment moves the due date forward one month and shows in history', async () => {
  const {r, storage} = await mount();
  await press(r, 'Pay premiums');
  const before = JSON.parse(storage.mem['wiqaya.v1'] ?? 'null');
  expect(before).toBeNull();
  const btn = r.root.findAll(x => x.props.accessibilityLabel === 'Record a payment I made' && typeof x.props.onPress === 'function')[0];
  await act(async () => btn.props.onPress());
  const s = JSON.parse(storage.mem['wiqaya.v1']);
  const pr = s.premiums.find((p: any) => p.id === 'pr1');
  expect(pr.paid.length).toBe(1);
  expect(pr.due).toBe('2027-02-03');
  expect(textOf(r)).toContain('does not charge a card');
});

test('teleconsult needs a reason, saves a request, and says it is not sent', async () => {
  const {r, storage} = await mount();
  await press(r, 'More');
  await press(r, 'Teleconsult');
  await press(r, 'Save request');
  expect(textOf(r)).toContain('Add a short reason');
  await type(r, 'tele-reason', 'Skin check');
  await press(r, 'Save request');
  const s = JSON.parse(storage.mem['wiqaya.v1']);
  expect(s.teleRequests.length).toBe(1);
  expect(s.teleRequests[0].date).toBe('2026-12-08');
  expect(textOf(r)).toContain('not a booking');
});

test('hospitals: call and directions explain the sample-data limit; list search filters', async () => {
  const {r} = await mount();
  await press(r, 'Hospitals');
  await press(r, 'Call');
  expect(textOf(r)).toContain('nothing to call');
  await press(r, 'Direction');
  expect(textOf(r)).toContain('no live maps');
  await press(r, 'List view');
  const inp = r.root.findAll(x => x.props.accessibilityLabel === 'Search hospitals' && typeof x.props.onChangeText === 'function')[0];
  await act(async () => inp.props.onChangeText('dental'));
  expect(textOf(r)).toContain('Cedar Dental');
  expect(r.root.findAll(x => x.props.accessibilityLabel === 'Mindwell Behavioral Center').length).toBe(0);
});

test('rewards checklist adds points and reset restores the sample data', async () => {
  const {r, storage} = await mount();
  await press(r, 'Rewards');
  await press(r, 'Walk 6,000 steps');
  expect(String(byId(r, 'points'))).toBe('10');
  await press(r, 'More');
  await press(r, 'Reset sample data');
  await press(r, 'Yes, reset sample data');
  expect(JSON.parse(storage.mem['wiqaya.v1']).goals[0].doneOn).toEqual([]);
});

test('pay with test gateway records a payment with a reference; a declined payment changes nothing', async () => {
  const {r, storage} = await mount();
  await press(r, 'Pay premiums');
  const btn = r.root.findAll(x => x.props.accessibilityLabel === 'Pay with test gateway' && typeof x.props.onPress === 'function')[0];
  await act(async () => { await btn.props.onPress(); });
  const s = JSON.parse(storage.mem['wiqaya.v1']);
  expect(s.premiums.find((p: any) => p.id === 'pr1').paid[0].ref).toMatch(/^test_/);
  expect(textOf(r)).toContain('test gateway, no real charge');
  // second payment on the same premium uses a new key and a new due date, so it also goes through
  const decline = {mode: 'test', label: 'Test gateway: no real charge is made', charge: async () => ({ok: false, code: 'declined', message: 'Test decline.'})} as any;
  const m = {};
  let r2!: TestRenderer.ReactTestRenderer; const st2 = makeStorage();
  await act(async () => { r2 = TestRenderer.create(<Provider clock={() => NOW} storage={st2} gateway={decline}><Shell /></Provider>); });
  await act(async () => {});
  await press(r2, 'Pay premiums');
  const b2 = r2.root.findAll(x => x.props.accessibilityLabel === 'Pay with test gateway' && typeof x.props.onPress === 'function')[0];
  await act(async () => { await b2.props.onPress(); });
  expect(textOf(r2)).toContain('Test decline.');
  expect(st2.mem['wiqaya.v1']).toBeUndefined();
  void m;
});
