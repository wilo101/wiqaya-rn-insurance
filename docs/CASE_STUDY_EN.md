# Wiqaya: a health-insurance companion in React Native

Personal portfolio build by Abdelrahman Walaa. Not a client project.

## Design credit
The look and screen set follow "Insurance Mobile App UI Design" by Ghani Pradita for Paperpillar (https://dribbble.com/shots/26673273-Insurance-Mobile-App-UI-Design). I did not design it. I rebuilt it as a working React Native app to practise turning a finished design into real, stateful screens. No assets from the shot are used.

## What I built
A single-member app with premiums, claims, hospitals, teleconsult requests, events, e-Cards and a rewards checklist. Everything the user enters is saved on the phone and survives a restart.

## Decisions
- Money is held in minor units (piastres) and parsed strictly, so "12.345" or "-3" are rejected instead of rounded.
- Business rules live in a pure `logic.ts` and the store takes an injected clock and storage, which made the screens testable with a fixed date.
- Claim status is a manual record. The app never pretends an insurer answered; the claims screen says so.
- Photos come from Wikimedia Commons under CC0 or CC BY and are credited. I avoided portraits of people, so avatars are initials.
- The map is a drawn schematic of sample locations, labelled as such, rather than a fake live map.

- Motion is mine: the reference is a static shot. I added screen transitions, a sliding tab indicator, press feedback and staggered entrances with React Native Animated, kept short so it does not slow the tasks.

## Verified
14 Jest tests cover the logic and the main flows (validation errors, saving a claim, status moves surviving a reload, recording a payment, teleconsult request, hospital search, rewards, reset). Screens and motion were checked as web renders of the same components (docs/motion-preview.mp4).

## Not verified, not built
Not run on a device or emulator. Not tested on iOS. Debug-signed arm64 APK only. Not store-ready. No insurer, payment, telehealth, hospital data, maps or backend integration exists; all data is sample data.
