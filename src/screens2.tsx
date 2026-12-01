import React, {useRef, useState} from 'react';
import {Dimensions, ImageBackground, ScrollView, Text, TextInput, View} from 'react-native';
import {ART} from './assets';
import {filterHospitals, Hospital, hospitalOpenNow, addDays, iso, prettyDate, timeSlots, parseISO} from './logic';
import {CATEGORIES, DOCTORS, EVENTS, HOSPITALS} from './seed';
import {useApp} from './store';
import {C, F} from './theme';
import {Avatar, Card, Chip, DarkButton, DarkFade, Header, Icon, Input, Notice, Photo, RoundButton, Tag, Tap, T} from './ui';

// Schematic map drawn with views. It is not a real map and has no live data.
const PINS: Record<string, [number, number]> = {h1: [0.55, 0.62], h2: [0.25, 0.35], h3: [0.78, 0.3], h4: [0.35, 0.8]};
function MapArt({selected, height, onPick, width}: {selected: string; height: number; onPick?: (id: string) => void; width: number}) {
  const roads = [
    {l: -40, t: height * 0.28, w: 700, h: 14, r: '-8deg'},
    {l: -40, t: height * 0.62, w: 700, h: 18, r: '6deg'},
    {l: 120, t: -20, w: 14, h: height + 80, r: '12deg'},
    {l: 250, t: -20, w: 20, h: height + 80, r: '-6deg'},
    {l: 340, t: -20, w: 12, h: height + 80, r: '20deg'},
  ];
  return (
    <View style={{height, backgroundColor: '#DEDDDC', overflow: 'hidden'}} accessibilityLabel="Schematic map, sample locations only">
      <View style={{position: 'absolute', left: 30, top: height * 0.4, width: 120, height: 90, borderRadius: 40, backgroundColor: '#D3D8D3'}} />
      {roads.map((r, i) => <View key={i} style={{position: 'absolute', left: r.l, top: r.t, width: r.w, height: r.h, backgroundColor: '#F1F0EF', transform: [{rotate: r.r}]}} />)}
      {HOSPITALS.map(h => {
        const [fx, fy] = PINS[h.id];
        const on = h.id === selected;
        const x = fx * width, y = fy * Math.min(height, 700);
        return (
          <Tap key={h.id} onPress={() => onPick?.(h.id)} accessibilityRole="button" accessibilityLabel={`Pin ${h.name}`} style={{position: 'absolute', left: x - 26, top: y - 26, width: 52, height: 52, alignItems: 'center', justifyContent: 'center'}}>
            {on && <View style={{position: 'absolute', width: 52, height: 52, borderRadius: 26, backgroundColor: 'rgba(232,128,63,0.25)', borderWidth: 1, borderColor: 'rgba(232,128,63,0.6)'}} />}
            <View style={{width: on ? 24 : 18, height: on ? 24 : 18, borderRadius: 12, backgroundColor: on ? '#E8803F' : '#8A8887', borderWidth: 4, borderColor: on ? '#FBD9C3' : '#F1F0EF'}} />
          </Tap>
        );
      })}
    </View>
  );
}

function Fade({h}: {h: number}) {
  return (
    <View style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: h}} pointerEvents="none">
      {Array.from({length: 28}).map((_, i) => <View key={i} style={{flex: 1, backgroundColor: `rgba(255,255,255,${(((i + 1) / 28) ** 1.6).toFixed(3)})`}} />)}
    </View>
  );
}

function HospitalCard({h, now, onNotice, big}: {h: Hospital; now: Date; onNotice: (t: string) => void; big?: boolean}) {
  const {state, toggleFavorite} = useApp();
  const open = hospitalOpenNow(h, now);
  const fav = state.favorites.includes(h.id);
  return (
    <View style={{backgroundColor: '#fff', borderRadius: 32, borderWidth: 3, borderColor: '#fff', overflow: 'hidden', elevation: 4}}>
      <View style={{height: big ? 210 : 160}}>
        <Photo k={h.photo} />
        <Fade h={70} />
      </View>
      <View style={{padding: 18, paddingTop: 6}}>
        <Tag text={h.category} />
        <Text style={[T.h2, {marginTop: 10}]}>{h.name}</Text>
        <View style={{flexDirection: 'row', alignItems: 'center', marginTop: 10}}>
          <Icon name="pin" size={14} color={C.grey} />
          <Text style={[T.small, {marginLeft: 8}]}>{h.address} ({h.distance}, sample)</Text>
        </View>
        <View style={{flexDirection: 'row', alignItems: 'center', marginTop: 6}}>
          <Icon name="pin" size={14} color={C.grey} />
          <Text style={[T.small, {marginLeft: 8}]}>{open ? `Open  ·  Closes ${h.close === '23:59' ? '24:00' : h.close}` : `Closed  ·  Opens ${h.open}`}</Text>
        </View>
        <View style={{flexDirection: 'row', alignItems: 'center', marginTop: 16}}>
          <DarkButton label={Dimensions.get('window').width < 360 ? 'Route' : 'Direction'} icon="arrow" onPress={() => onNotice('This build has no live maps. The address is sample data.')} style={{flex: 1, marginRight: 10, paddingHorizontal: Dimensions.get('window').width < 360 ? 8 : 22}} />
          <RoundButton icon="phone" label="Call" onPress={() => onNotice('No phone number is stored in the sample data, so there is nothing to call.')} />
          <View style={{width: 10}} />
          <RoundButton icon="heart" label={fav ? 'Remove from saved' : 'Save hospital'} dark={fav} onPress={() => toggleFavorite(h.id)} />
        </View>
      </View>
    </View>
  );
}

export function Hospitals({back, initialMode = 'cards'}: {back: () => void; initialMode?: 'cards' | 'list'}) {
  const {now} = useApp();
  const [mode, setMode] = useState<'cards' | 'list'>(initialMode);
  const [sel, setSel] = useState(HOSPITALS[0].id);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const sc = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const [width, setWidth] = useState(390);
  const cw = width - 80;
  const list = filterHospitals(HOSPITALS, q, cat);
  const toggle = (
    <View style={{flexDirection: 'row', backgroundColor: '#DCDBDA', borderRadius: 999, padding: 4}}>
      {(['cards', 'list'] as const).map(m => (
        <Tap key={m} onPress={() => setMode(m)} accessibilityRole="button" accessibilityLabel={m === 'cards' ? 'Card view' : 'List view'} style={{width: 46, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center', backgroundColor: mode === m ? '#fff' : 'transparent'}}>
          <Icon name={m === 'cards' ? 'doc' : 'more'} size={17} color={mode === m ? C.ink : C.grey} />
        </Tap>
      ))}
    </View>
  );
  return (
    <View style={{flex: 1}} onLayout={e => setWidth(e.nativeEvent.layout.width)}>
      <Header title="Hospitals" onBack={back} right={toggle} />
      {notice && <View style={{paddingHorizontal: 20}}><Tap onPress={() => setNotice(null)}><Notice text={notice} /></Tap></View>}
      {mode === 'cards' ? (
        <View style={{flex: 1}}>
          <View style={{position: 'absolute', left: 0, right: 0, top: 0, bottom: 0}}><MapArt width={width} selected={sel} height={900} onPick={id => {setSel(id); sc.current?.scrollTo({x: HOSPITALS.findIndex(h => h.id === id) * (cw + 14), animated: true});}} /></View>
          <ScrollView ref={sc} horizontal pagingEnabled={false} snapToInterval={cw + 14} decelerationRate="fast" showsHorizontalScrollIndicator={false}
            contentContainerStyle={{paddingHorizontal: 20, paddingTop: 18, alignItems: 'flex-start'}} style={{flexGrow: 0}}
            onMomentumScrollEnd={e => setSel(HOSPITALS[Math.max(0, Math.min(HOSPITALS.length - 1, Math.round(e.nativeEvent.contentOffset.x / (cw + 14))))].id)}>
            {HOSPITALS.map(h => (
              <View key={h.id} style={{width: cw, marginRight: 14}}><HospitalCard h={h} now={now} onNotice={setNotice} big /></View>
            ))}
          </ScrollView>
        </View>
      ) : (
        <ScrollView contentContainerStyle={{paddingBottom: 130}} keyboardShouldPersistTaps="handled">
          <View style={{marginHorizontal: 10, borderRadius: 30, overflow: 'hidden'}}><MapArt width={width - 20} selected={sel} height={250} onPick={setSel} /></View>
          <View style={{paddingHorizontal: 20, marginTop: 14}}>
            <View style={{flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 999, paddingHorizontal: 16, height: 46}}>
              <Icon name="search" size={16} color={C.grey} />
              <TextInput value={q} onChangeText={setQ} placeholder="Search hospitals" placeholderTextColor="#B5B3B2" accessibilityLabel="Search hospitals" style={{flex: 1, marginLeft: 10, fontFamily: F.r, fontSize: 14.5, color: C.ink}} />
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginTop: 12}}>
              <Chip label="All" active={!cat} onPress={() => setCat(null)} />
              {CATEGORIES.map(c => <Chip key={c} label={c.split(' ')[0] === 'General' ? 'General' : c.split(' ')[0]} active={cat === c} onPress={() => setCat(cat === c ? null : c)} />)}
            </ScrollView>
            {list.length === 0 && <Text style={[T.body, {marginTop: 16}]}>No hospital matches.</Text>}
            {list.map(h => (
              <Tap key={h.id} onPress={() => setSel(h.id)} accessibilityRole="button" accessibilityLabel={h.name}>
                <View style={{flexDirection: 'row', backgroundColor: '#fff', borderRadius: 26, overflow: 'hidden', marginTop: 12, borderWidth: sel === h.id ? 2 : 0, borderColor: '#E8803F'}}>
                  <View style={{width: 100, height: 100}}><Photo k={h.photo} /></View>
                  <View style={{flex: 1, padding: 12, justifyContent: 'center'}}>
                    <Tag text={h.category} />
                    <Text style={[T.h3, {marginTop: 8, fontSize: 15}]}>{h.name}</Text>
                    <Text style={[T.small, {marginTop: 3}]}>{h.address} ({h.distance}, sample)</Text>
                  </View>
                </View>
              </Tap>
            ))}
            <Notice text="Hospitals, addresses and distances are invented sample data. The map is a drawing, not a live map." />
          </View>
        </ScrollView>
      )}
    </View>
  );
}

export function Tele({back}: {back: () => void}) {
  const {state, now, requestTele, deleteTele} = useApp();
  const [doctorId, setDoc] = useState(DOCTORS[0].id);
  const days = [1, 2, 3, 4, 5].map(n => iso(addDays(now, n)));
  const [date, setDate] = useState(days[0]);
  const [time, setTime] = useState(timeSlots[1]);
  const [reason, setReason] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  return (
    <View style={{flex: 1}}>
      <Header title="Teleconsult" onBack={back} />
      <ScrollView contentContainerStyle={{padding: 20, paddingBottom: 60}} keyboardShouldPersistTaps="handled">
        <Text style={[T.small, {marginLeft: 4, marginBottom: 8}]}>Doctor (sample)</Text>
        {DOCTORS.map(d => (
          <Tap key={d.id} onPress={() => setDoc(d.id)} accessibilityRole="button" accessibilityLabel={d.name}>
            <Card style={{padding: 14, marginBottom: 10, flexDirection: 'row', alignItems: 'center', borderColor: doctorId === d.id ? C.accent : '#fff'}}>
              <Avatar name={d.name.replace('Dr. ', '')} size={46} />
              <View style={{marginLeft: 14}}>
                <Text style={T.h3}>{d.name}</Text>
                <Text style={T.small}>{d.specialty}</Text>
              </View>
            </Card>
          </Tap>
        ))}
        <Text style={[T.small, {marginLeft: 4, marginVertical: 8}]}>Day</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {days.map(d => <Chip key={d} label={prettyDate(d).replace(/, \d{4}/, '')} active={date === d} onPress={() => setDate(d)} />)}
        </ScrollView>
        <Text style={[T.small, {marginLeft: 4, marginVertical: 8}]}>Time</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{marginBottom: 14}}>
          {timeSlots.map(t => <Chip key={t} label={t} active={time === t} onPress={() => setTime(t)} />)}
        </ScrollView>
        <Input label="Reason" value={reason} onChangeText={v => {setReason(v); setErr(null);}} placeholder="Short reason for the visit" testID="tele-reason" />
        {err && <Text style={{fontFamily: F.m, color: C.accent, marginBottom: 10, marginLeft: 4}}>{err}</Text>}
        <DarkButton label="Save request" icon="video" onPress={() => {const e = requestTele({doctorId, date, time, reason}); setErr(e); if (!e) {setSaved(true); setReason('');}}} />
        <Notice text="This saves a note on your phone. It is not a booking: nothing is sent to a doctor or clinic, and no call is arranged." />
        {saved && <Text style={[T.small, {color: C.ink, marginLeft: 4}]}>Request saved.</Text>}
        {state.teleRequests.map(t => {
          const d = DOCTORS.find(x => x.id === t.doctorId)!;
          return (
            <Card key={t.id} style={{padding: 16, marginTop: 12, flexDirection: 'row', alignItems: 'center'}}>
              <View style={{flex: 1}}>
                <Text style={T.h3}>{d.name}</Text>
                <Text style={T.small}>{prettyDate(t.date)}, {t.time}  ·  {t.reason}</Text>
              </View>
              <Tap onPress={() => deleteTele(t.id)} accessibilityRole="button" accessibilityLabel="Delete request"><Text style={{fontFamily: F.m, color: C.accent}}>Delete</Text></Tap>
            </Card>
          );
        })}
      </ScrollView>
    </View>
  );
}

export function Events({go, back}: {go: (n: string, p?: any) => void; back: () => void}) {
  return (
    <View style={{flex: 1}}>
      <Header title="Events" onBack={back} />
      <ScrollView contentContainerStyle={{padding: 20, paddingBottom: 60}}>
        {EVENTS.map(e => (
          <Tap key={e.id} onPress={() => go('event', e.id)} accessibilityRole="button" accessibilityLabel={e.title} style={{height: 230, borderRadius: 30, overflow: 'hidden', marginBottom: 14}}>
            <Photo k={e.photo} />
            <DarkFade h={120} />
            <View style={{position: 'absolute', top: 14, left: 14}}><Tag text={e.tag} tone="white" /></View>
            <Text style={{position: 'absolute', left: 18, right: 18, bottom: 18, fontFamily: F.m, color: '#fff', fontSize: 18, lineHeight: 24}}>{e.title}</Text>
          </Tap>
        ))}
      </ScrollView>
    </View>
  );
}

export function EventDetail({id, back}: {id: string; back: () => void}) {
  const e = EVENTS.find(x => x.id === id)!;
  return (
    <View style={{flex: 1}}>
      <Header title={e.tag} onBack={back} />
      <ScrollView contentContainerStyle={{padding: 20, paddingBottom: 60}}>
        <View style={{height: 220, borderRadius: 30, overflow: 'hidden'}}><Photo k={e.photo} /></View>
        <Text style={[T.h1, {marginTop: 18, fontSize: 24}]}>{e.title}</Text>
        <Text style={[T.body, {marginTop: 12}]}>{e.body}</Text>
      </ScrollView>
    </View>
  );
}

export function ECard({back}: {back: () => void}) {
  const {state} = useApp();
  const p = state.policies[0];
  return (
    <View style={{flex: 1}}>
      <Header title="e-Card" onBack={back} />
      <View style={{padding: 20}}>
        <ImageBackground source={ART.ecard} style={{height: 210, borderRadius: 30, overflow: 'hidden', padding: 22}} imageStyle={{borderRadius: 30}}>
          <Text style={{fontFamily: F.m, color: '#fff', fontSize: 22, alignSelf: 'flex-end', letterSpacing: 0.6}}>{p.number}</Text>
          <Text style={{fontFamily: F.r, color: 'rgba(255,255,255,0.85)', fontSize: 13, alignSelf: 'flex-end', marginTop: 4}}>{p.name}</Text>
          <View style={{flex: 1}} />
          <View style={{flexDirection: 'row', alignItems: 'center'}}>
            <Avatar name={state.member.name} size={54} />
            <View style={{marginLeft: 14}}>
              <Text style={{fontFamily: F.m, color: '#fff', fontSize: 17}}>{state.member.name}</Text>
              <Text style={{fontFamily: F.r, color: 'rgba(255,255,255,0.85)', fontSize: 13}}>{state.member.tier}</Text>
            </View>
          </View>
        </ImageBackground>
        <Notice text="Sample card with an invented number. It is not valid with any insurer or hospital." />
      </View>
    </View>
  );
}

export function About({back}: {back: () => void}) {
  const P = ({t}: {t: string}) => <Text style={[T.body, {marginBottom: 10}]}>{t}</Text>;
  const H = ({t}: {t: string}) => <Text style={[T.h3, {marginTop: 16, marginBottom: 8}]}>{t}</Text>;
  return (
    <View style={{flex: 1}}>
      <Header title="About and credits" onBack={back} />
      <ScrollView contentContainerStyle={{padding: 20, paddingBottom: 60}}>
        <H t="What this is" />
        <P t="Wiqaya is a working insurance companion that runs fully on this phone with invented sample data. It keeps your policies, premium due dates, claim notes, saved hospitals, teleconsult requests and a wellness checklist." />
        <H t="What it does not do" />
        <P t="It does not connect to any insurer, hospital, doctor, payment provider or map service. It cannot pay a premium, submit or settle a claim, confirm a doctor visit, call a hospital or give directions. Statuses change only when you tap them." />
        <H t="Design reference" />
        <P t="The visual design follows the shot 'Insurance Mobile App UI Design' by Ghani Pradita for Paperpillar (https://dribbble.com/shots/26673273-Insurance-Mobile-App-UI-Design). The design belongs to its authors. This is an independent implementation in React Native, with its own code and its own images. No file from the shot is used." />
        <H t="Photos (Wikimedia Commons)" />
        <P t="All photos were resized and cropped. They are generic photos, not the sample hospitals shown. Full source URLs and licences are in CREDITS.md in the source." />
        <P t="Building photos: ManuelB701 (CC0), Dale Cruse (CC BY 4.0), Chris Barbalis (CC0), Donald Lee Pardue (CC BY 2.0). Event photos: Simon Hattinga Verschure (CC0), Shixart1985 (CC BY 2.0)." />
        <H t="Font" />
        <P t="Hanken Grotesk, SIL Open Font License 1.1. A substitute: the reference font was not identified." />
      </ScrollView>
    </View>
  );
}
