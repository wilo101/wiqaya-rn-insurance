import React, {useEffect, useRef} from 'react';
import {Animated, Easing, Image, ImageBackground, Platform, Pressable, StyleSheet, Text, TextInput, View, ViewStyle, StyleProp, TextStyle} from 'react-native';
import {ART, ICON, IconName, PHOTO} from './assets';
import {initials} from './logic';
import {C, F, R} from './theme';

export const T = StyleSheet.create({
  h1: {fontFamily: F.m, fontSize: 28, color: C.ink, letterSpacing: -0.5},
  h2: {fontFamily: F.m, fontSize: 21, color: C.ink, letterSpacing: -0.3},
  h3: {fontFamily: F.m, fontSize: 17, color: C.ink},
  body: {fontFamily: F.r, fontSize: 14, color: C.ink, lineHeight: 20},
  small: {fontFamily: F.r, fontSize: 12.5, color: C.grey},
  tiny: {fontFamily: F.m, fontSize: 11, color: C.ink},
});

export type {IconName};
export const Icon = ({name, size = 20, color = C.ink, style}: {name: IconName; size?: number; color?: string; style?: any}) => (
  <Image source={ICON[name]} style={[{width: size, height: size, tintColor: color}, style]} resizeMode="contain" />
);

export const Card = ({children, style}: {children: React.ReactNode; style?: StyleProp<ViewStyle>}) => (
  <View style={[s.card, style]}>{children}</View>
);

export const DarkButton = ({label, onPress, icon, style, disabled}: {label: string; onPress?: () => void; icon?: IconName; style?: StyleProp<ViewStyle>; disabled?: boolean}) => (
  <Tap onPress={disabled ? undefined : onPress} accessibilityRole="button" accessibilityLabel={label} style={[{opacity: disabled ? 0.45 : 1}, style]}>
    <ImageBackground source={ART.dark} style={s.dark} imageStyle={{borderRadius: R.pill}}>
      {icon && <Icon name={icon} size={16} color="#fff" style={{marginRight: 8}} />}
      <Text style={s.darkText}>{label}</Text>
    </ImageBackground>
  </Tap>
);

export const RoundButton = ({icon, onPress, label, size = 46, dark}: {icon: IconName; onPress?: () => void; label: string; size?: number; dark?: boolean}) => (
  <Tap onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={[s.round, {width: size, height: size, borderRadius: size / 2, backgroundColor: dark ? C.ink : '#F2F1F0'}]}>
    <Icon name={icon} size={size * 0.42} color={dark ? '#fff' : C.ink} />
  </Tap>
);

export const Tag = ({text, tone = 'peach'}: {text: string; tone?: 'peach' | 'grey' | 'rose' | 'white'}) => (
  <View style={[s.tag, tone === 'peach' && {backgroundColor: C.peachTag}, tone === 'grey' && {backgroundColor: '#DAD8D7'}, tone === 'rose' && {backgroundColor: '#F2C9C2'}, tone === 'white' && {backgroundColor: 'rgba(255,255,255,0.85)'}]}>
    <Text style={s.tagText}>{text}</Text>
  </View>
);

export const Chip = ({label, icon, onPress, active}: {label: string; icon?: IconName; onPress?: () => void; active?: boolean}) => (
  <Tap onPress={onPress} accessibilityRole="button" accessibilityLabel={label} style={[s.chip, active && {backgroundColor: C.ink}]}>
    {icon && <Icon name={icon} size={15} color={active ? '#fff' : C.grey} style={{marginRight: 7}} />}
    <Text style={[T.tiny, {fontSize: 12.5, color: active ? '#fff' : C.ink}]}>{label}</Text>
  </Tap>
);

export const Avatar = ({name, size = 44}: {name: string; size?: number}) => (
  <View style={{width: size, height: size, borderRadius: size / 2, backgroundColor: C.tan, alignItems: 'center', justifyContent: 'center'}}>
    <Text style={{fontFamily: F.s, color: '#fff', fontSize: size * 0.36}}>{initials(name)}</Text>
  </View>
);

export const Photo = ({k, style}: {k: string; style?: StyleProp<ViewStyle>}) => (
  <Image source={PHOTO[k]} style={[{width: '100%', height: '100%'}, style as any]} resizeMode="cover" />
);

export const Header = ({title, onBack, right}: {title: string; onBack?: () => void; right?: React.ReactNode}) => (
  <View style={s.header}>
    {onBack ? <RoundButton icon="back" label="Back" onPress={onBack} /> : null}
    <Text style={[T.h3, {flex: 1, marginLeft: onBack ? 14 : 4, fontSize: onBack ? 17 : 24}]}>{title}</Text>
    {right}
  </View>
);

export const Input = ({label, style, ...p}: {label: string} & React.ComponentProps<typeof TextInput>) => (
  <View style={{marginBottom: 14}}>
    <Text style={[T.small, {marginBottom: 6, marginLeft: 4}]}>{label}</Text>
    <TextInput placeholderTextColor="#B5B3B2" style={[s.input, style as StyleProp<TextStyle>]} accessibilityLabel={label} {...p} />
  </View>
);

export const Notice = ({text}: {text: string}) => (
  <View style={s.notice}>
    <Text style={[T.small, {color: C.brown, lineHeight: 17}]}>{text}</Text>
  </View>
);

export const Section = ({title, right}: {title: string; right?: React.ReactNode}) => (
  <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 26, marginBottom: 12}}>
    <Text style={T.h2}>{title}</Text>
    {right}
  </View>
);

const s = StyleSheet.create({
  card: {backgroundColor: C.card, borderRadius: R.card, borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.9)', elevation: 3, shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 18, shadowOffset: {width: 0, height: 8}},
  dark: {height: 48, paddingHorizontal: 22, borderRadius: R.pill, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', overflow: 'hidden'},
  darkText: {fontFamily: F.m, color: '#fff', fontSize: 14.5},
  round: {alignItems: 'center', justifyContent: 'center', elevation: 2, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 8, shadowOffset: {width: 0, height: 3}},
  tag: {alignSelf: 'flex-start', paddingHorizontal: 11, paddingVertical: 5, borderRadius: R.pill},
  tagText: {fontFamily: F.m, fontSize: 11, color: C.ink},
  chip: {flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', paddingHorizontal: 16, height: 42, borderRadius: R.pill, marginRight: 10, elevation: 1},
  header: {flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 12},
  input: {backgroundColor: '#fff', borderRadius: 18, paddingHorizontal: 18, height: 50, fontFamily: F.r, fontSize: 15, color: C.ink},
  notice: {backgroundColor: 'rgba(216,183,170,0.35)', borderRadius: 16, padding: 14, marginVertical: 8},
});

/** Soft dark fade over the bottom of a photo (stacked translucent bands, no gradient library). */
export const DarkFade = ({h}: {h: number}) => (
  <View style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: h}} pointerEvents="none">
    {Array.from({length: 10}).map((_, i) => <View key={i} style={{flex: 1, backgroundColor: `rgba(30,24,22,${(((i + 1) / 10) ** 1.5 * 0.7).toFixed(3)})`}} />)}
  </View>
);

const APressable = Animated.createAnimatedComponent(Pressable);
const USE_NATIVE = Platform.OS !== 'web';

/** Pressable with a spring scale on press. */
export function Tap({style, onPressIn, onPressOut, ...rest}: any) {
  const sc = useRef(new Animated.Value(1)).current;
  const to = (v: number) => Animated.spring(sc, {toValue: v, speed: 60, bounciness: 0, useNativeDriver: USE_NATIVE}).start();
  return (
    <APressable
      {...rest}
      onPressIn={(e: any) => {to(0.96); onPressIn?.(e);}}
      onPressOut={(e: any) => {to(1); onPressOut?.(e);}}
      style={[style, {transform: [{scale: sc}]}]}
    />
  );
}

/** Fades and lifts its children in, after an optional delay (ms). */
export function Rise({children, delay = 0, style}: {children: React.ReactNode; delay?: number; style?: StyleProp<ViewStyle>}) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, {toValue: 1, duration: 420, delay, easing: Easing.out(Easing.cubic), useNativeDriver: USE_NATIVE}).start();
  }, [v, delay]);
  return (
    <Animated.View style={[style, {opacity: v, transform: [{translateY: v.interpolate({inputRange: [0, 1], outputRange: [18, 0]})}]}]}>
      {children}
    </Animated.View>
  );
}
