// Web render of the same React Native components, used only to produce preview screenshots.
import React from 'react';
import {createRoot} from 'react-dom/client';
import {View} from 'react-native';
import {Shell} from '../App';
import {Provider} from '../src/store';
import {seedState} from '../src/seed';
import {iso, addDays} from '../src/logic';

const NOW = new Date(2026, 10, 28, 20, 0);
const q = new URLSearchParams(location.search);
const route = (q.get('r') || 'home').split(',').map(x => {
  const [n, p] = x.split(':');
  return {n, p: p === 'list' || p === 'cards' ? p : p};
});
const s = seedState(NOW);
if (q.get('tele')) s.teleRequests = [{id: 't1', doctorId: 'd1', date: iso(addDays(NOW, 2)), time: '10:30', reason: 'Skin check', created: iso(NOW)}];
if (q.get('paid')) {
  s.premiums[0].paid = [{on: iso(addDays(NOW, -30)), amountMinor: 136500}];
  s.goals[0].doneOn = [iso(NOW)]; s.goals[3].doneOn = [iso(NOW)];
}
const mem: Record<string, string> = {'wiqaya.v1': JSON.stringify(s)};
const storage = {getItem: async (k: string) => mem[k] ?? null, setItem: async (k: string, v: string) => {mem[k] = v;}} as any;
createRoot(document.getElementById('root')!).render(
  <View style={{width: '100%', height: '100%', overflow: 'hidden', backgroundColor: '#EBEBEB'}}>
    <Provider clock={() => NOW} storage={storage}>
      <Shell initial={route} />
    </Provider>
  </View>,
);
