import React, {useEffect, useRef, useState} from 'react';
import {Animated, Easing, ImageBackground, Platform, SafeAreaView, StatusBar, Text, View} from 'react-native';
import {ART} from './src/assets';
import {Provider} from './src/store';
import {About, ECard, EventDetail, Events, Hospitals, Tele} from './src/screens2';
import {Claims, ClaimDetail, Home, More, NewClaim, Premiums, Rewards, Statements} from './src/screens1';
import {C, F} from './src/theme';
import {Icon, IconName, Tap} from './src/ui';

type Route = {n: string; p?: any};
const TABS: {n: string; label: string; icon: IconName}[] = [
  {n: 'home', label: 'Home', icon: 'home'},
  {n: 'claims', label: 'Claims', icon: 'folder'},
  {n: 'rewards', label: 'Rewards', icon: 'gift'},
  {n: 'more', label: 'More', icon: 'more'},
];

export function Shell({initial}: {initial?: Route[]}) {
  const [stack, setStack] = useState<Route[]>(initial ?? [{n: 'home'}]);
  const cur = stack[stack.length - 1];
  const isTab = TABS.some(t => t.n === cur.n);
  const [kind, setKind] = useState<'push' | 'back' | 'tab'>('tab');
  const go = (n: string, p?: any) => {
    const tab = TABS.some(t => t.n === n);
    setKind(tab ? 'tab' : 'push');
    setStack(s => (tab ? [{n}] : [...s, {n, p}]));
  };
  const back = () => {
    setKind('back');
    setStack(s => (s.length > 1 ? s.slice(0, -1) : s));
  };
  const enter = useRef(new Animated.Value(1)).current;
  const tabX = useRef(new Animated.Value(Math.max(0, TABS.findIndex(t => t.n === cur.n)))).current;
  const key = stack.length + ':' + cur.n + ':' + String(cur.p ?? '');
  useEffect(() => {
    enter.setValue(0);
    Animated.timing(enter, {toValue: 1, duration: kind === 'push' ? 380 : 300, easing: Easing.out(Easing.cubic), useNativeDriver: Platform.OS !== 'web'}).start();
    const i = TABS.findIndex(t => t.n === cur.n);
    if (i >= 0) Animated.spring(tabX, {toValue: i, speed: 14, bounciness: 6, useNativeDriver: Platform.OS !== 'web'}).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  const dx = kind === 'push' ? 36 : kind === 'back' ? -24 : 0;
  const dy = kind === 'tab' ? 14 : 0;
  const [navW, setNavW] = useState(0);
  let body: React.ReactNode;
  switch (cur.n) {
    case 'home': body = <Home go={go} />; break;
    case 'claims': body = <Claims go={go} />; break;
    case 'rewards': body = <Rewards />; break;
    case 'more': body = <More go={go} />; break;
    case 'premiums': body = <Premiums go={go} back={back} />; break;
    case 'statements': body = <Statements back={back} />; break;
    case 'newClaim': body = <NewClaim back={back} />; break;
    case 'claim': body = <ClaimDetail id={cur.p} back={back} />; break;
    case 'hospitals': body = <Hospitals back={back} initialMode={cur.p} />; break;
    case 'tele': body = <Tele back={back} />; break;
    case 'events': body = <Events go={go} back={back} />; break;
    case 'event': body = <EventDetail id={cur.p} back={back} />; break;
    case 'ecard': body = <ECard back={back} />; break;
    case 'about': body = <About back={back} />; break;
    default: body = <Home go={go} />;
  }
  return (
    <ImageBackground source={ART.canvas} style={{flex: 1, backgroundColor: C.canvas}}>
      <SafeAreaView style={{flex: 1}}>
        <StatusBar barStyle="dark-content" />
        <Animated.View style={{flex: 1, opacity: enter, transform: [{translateX: enter.interpolate({inputRange: [0, 1], outputRange: [dx, 0]})}, {translateY: enter.interpolate({inputRange: [0, 1], outputRange: [dy, 0]})}]}}>{body}</Animated.View>
        {isTab && (
          <View style={{position: 'absolute', left: 12, right: 12, bottom: 12, height: 74, backgroundColor: '#fff', borderRadius: 34, flexDirection: 'row', alignItems: 'center', elevation: 8, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 20, shadowOffset: {width: 0, height: 8}}} onLayout={e => setNavW(e.nativeEvent.layout.width)}>
            {navW > 0 && (
              <Animated.View pointerEvents="none" style={{position: 'absolute', top: 7, left: 0, width: navW / 4, alignItems: 'center', opacity: isTab ? 1 : 0, transform: [{translateX: tabX.interpolate({inputRange: [0, 1, 2, 3], outputRange: [0, navW / 4, (navW / 4) * 2, (navW / 4) * 3]})}]}}>
                <View style={{width: 28, height: 4, borderRadius: 2, backgroundColor: C.accent}} />
              </Animated.View>
            )}
            {TABS.map(t => {
              const on = cur.n === t.n;
              return (
                <Tap key={t.n} onPress={() => go(t.n)} accessibilityRole="tab" accessibilityState={{selected: on}} accessibilityLabel={t.label} style={{flex: 1, alignItems: 'center'}}>
                  <Icon name={t.icon} size={24} color={on ? C.ink : '#C9C7C6'} />
                  <Text style={{fontFamily: on ? F.s : F.r, fontSize: 11.5, marginTop: 5, color: on ? C.ink : '#BDBBBA'}}>{t.label}</Text>
                </Tap>
              );
            })}
          </View>
        )}
      </SafeAreaView>
    </ImageBackground>
  );
}

export default function App() {
  return (
    <Provider>
      <Shell />
    </Provider>
  );
}
