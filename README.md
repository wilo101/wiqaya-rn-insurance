<p align="center"><img src="docs/showcase/wiqaya-hero.jpg" alt="Wiqaya app screens, design render" width="520"></p>

<p align="center"><sub>Design render built from the app's own screenshots. All data shown is sample data.</sub></p>

# Wiqaya (working title)

A React Native (TypeScript, Expo SDK 58, RN 0.88) health-insurance companion app for a single member. Package id `dev.walaa.wiqaya` is a placeholder. Design follows the Dribbble shot by Ghani Pradita / Paperpillar, see CREDITS.md.

## What works
- Home: member header, open claims count, upcoming premiums, services, events, member cards, last video visit request.
- Premiums and statements: record a payment you made elsewhere; the due date moves one month and history is kept.
- Claims: add a claim with validation (type, date not in the future, amount), keep it as a draft, then move the status yourself (draft, submitted, settled or declined).
- Hospitals: card and list views, search, category filter, open-now from stored hours, schematic map.
- Teleconsult: save a request (reason, tomorrow's date, slot). It is a note, not a booking.
- Events, member cards, rewards checklist with points and levels, reset to sample data.
- Premiums can be paid through a test-mode gateway (no real charge). Data is stored in SQLite on the phone (premiums, payments, claims and teleconsult requests are real tables), with Redux Toolkit holding app state. Android auto-backup is off.

## Motion
React Native `Animated` (native driver on device): screen transitions (push slides in and fades, back slides the other way, tab switches fade and lift), a sliding tab indicator with a spring, a press scale on every tappable, and staggered fade-up of Home content and claim cards. Motion was recorded from the web render (`docs/motion-preview.mp4`, `preview/record.js`). The reference shot is static, so this motion is my own addition, not taken from it. Native-driver motion has not been seen on a device or emulator. Reduce-motion settings are not handled yet.

## What it is not
All people, hospitals, policies, addresses and amounts are invented sample data, labelled as such in the UI. There is no insurer connection, no real payment (only the test gateway), no claim processing, no teleconsult provider, no hospital directory, no live maps, no account or login, no sync between devices.

## Tested
- `npx jest`: 19 tests (platform/storage, pure logic, and screen flows using react-test-renderer with in-memory storage and a fixed clock).
- `npx tsc --noEmit`.
- Screens in `docs/screens` are renders of the same components through react-native-web in headless Chrome. They are not device or emulator captures.
- Before the Expo migration, the release APK was built (arm64-v8a only), but not run on a device.

## Not done
Debug-signed only, no keystore. Not store-ready: no final app id, icon, privacy policy or store listing. Hanken Grotesk is a font substitute.

## Run
Wiqaya uses an **Expo development build**, not Expo Go. The development build includes OP-SQLite, which preserves the existing native database and schema. The package and bundle ID stay `dev.walaa.wiqaya`. The native projects are kept in source control; do not use `expo prebuild --clean` to replace them.

```sh
npm ci --legacy-peer-deps
npm test -- --runInBand
npm exec -- tsc --noEmit
npm run android  # Android SDK and an emulator or USB device
npm run ios      # macOS, Xcode and CocoaPods
npm start        # reopen Metro after installing the development build
```

The iOS minimum is 16.4. Expo uses the `wiqaya://` app scheme to open the development build. Metro networking is enabled in debug only. The Android release build remains offline, with backup disabled.
Web render harness (screenshots and motion video only): `node preview/build.mjs && node preview/shoot.js home="r=home"`, `node preview/record.js /tmp/rec`. The harness fixes the clock at 2026-11-28 20:00 so renders are repeatable; the app itself uses the device clock, and sample dates are relative to the current day.

## Contrast
Text colours were checked against their backgrounds by computing WCAG contrast ratios from the theme palette. Text colours below 4.5:1 were darkened (see src/theme.ts). Not checked: text drawn over photos, and every screen state on a device.

## Showcase

<p align="center">
<img src="docs/showcase/wiqaya-series1.jpg" alt="Wiqaya screen render" width="320">
<img src="docs/showcase/wiqaya-series2.jpg" alt="Wiqaya screen render" width="320">
</p>

### Tests and structure

<p align="center"><img src="docs/showcase/wiqaya-evidence.jpg" alt="Wiqaya source structure and automated test results" width="640"></p>

<sub>The test counts in the image come from a real run of this repo's test suite. See COVERAGE.md for what is and is not covered. Personal portfolio build, sample data only.</sub>
