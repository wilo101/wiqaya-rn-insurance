# Coverage

Tested: 14 Jest tests. Checked visually in a react-native-web render at 320x568 (home, hospitals, premiums, claims, rewards, more, teleconsult, e-card; scrolled to the end where the screen scrolls) and 390x844.
Fixed: the hospital card's Direction button was clipped at 320; it now reads "Route" below 360 wide.
Not tested: native Android/iOS runtime, other browsers, font scaling, screen reader. The map is a schematic drawing; no live maps, calls or bookings. Sample data only.

## Security notes (source review, not an assurance)

- No network calls, eval, WebView, embedded secrets or logging of user data in `src` (checked by search). The unused INTERNET permission was removed from the Android manifest; the built APK has no requested permissions of its own.
- `allowBackup` is false and cleartext traffic is off in the built APK.
- `npm audit` reports 0 vulnerabilities for production dependencies.
- Not covered: native runtime behaviour, dynamic or penetration testing, release signing (the APK is debug-signed), dependency review beyond `npm audit`.

## Platform layer (added)
- Redux Toolkit holds app state (`src/redux.ts`). TypeScript throughout.
- SQLite via op-sqlite (`src/db.ts`): premiums, payments, claims and teleconsult requests are real tables, the rest key/value rows, written in a transaction with rollback. The file is not encrypted. Jest runs the same code on Node's built-in SQLite. The web preview uses AsyncStorage.
- Payment: `PaymentGateway` and `TestGateway` (`src/gateway.ts`). "Pay with test gateway" on Premiums charges the premium, and on approval records the payment with the gateway reference and moves the due date. A decline shows its message and changes nothing. "Record a payment I made" is unchanged. No real provider, card data or network is involved.
- Tests: 19 Jest tests (4 platform tests on real SQLite, 1 UI flow for approve and decline).
- Not present: React Navigation (own stack), push or local notifications, tablet layout, Firebase or real accounts. Nothing is tested on a device.
