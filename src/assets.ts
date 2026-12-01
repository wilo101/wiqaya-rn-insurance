export const ART = {
  header: require('./assets/header.png'),
  ecard: require('./assets/ecard.png'),
  ecardGrey: require('./assets/ecard_grey.png'),
  dark: require('./assets/dark.png'),
  canvas: require('./assets/canvas.png'),
  pill: require('./assets/pill.png'),
};
export const PHOTO: Record<string, any> = {
  clinic: require('./photos/clinic.jpg'),
  tower: require('./photos/tower.jpg'),
  colorful: require('./photos/colorful.jpg'),
  glass: require('./photos/glass.jpg'),
  typing: require('./photos/typing.jpg'),
  hand: require('./photos/hand.jpg'),
};
export const ICON = {
  home: require('./icons/home.png'), folder: require('./icons/folder.png'), gift: require('./icons/gift.png'), more: require('./icons/more.png'),
  back: require('./icons/back.png'), chev: require('./icons/chev.png'), check: require('./icons/check.png'), pin: require('./icons/pin.png'),
  phone: require('./icons/phone.png'), arrow: require('./icons/arrow.png'), search: require('./icons/search.png'), heart: require('./icons/heart.png'),
  plus: require('./icons/plus.png'), doc: require('./icons/doc.png'), video: require('./icons/video.png'), wallet: require('./icons/wallet.png'),
  clinic: require('./icons/clinic.png'), clock: require('./icons/clock.png'), star: require('./icons/star.png'), download: require('./icons/download.png'),
};
export type IconName = keyof typeof ICON;
