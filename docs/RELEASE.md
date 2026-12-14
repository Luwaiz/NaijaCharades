# Releasing Naija Charades

Store rules were read on 14 December 2026. Check the linked pages again before submitting.
Items marked *(confirm)* were not read from those pages.

## Before the first build

- [ ] **Choose the app ID.** `app.json` has `com.naijacharades.app` for both `ios.bundleIdentifier` and `android.package`. It cannot be changed after the first upload. Use a domain you control.
- [ ] Apple Developer Program account (yearly fee) and Google Play Console account (one-off fee).
- [ ] Expo account, then `npx eas-cli@latest login` and `npx eas-cli@latest init`.
- [ ] Commit the project. EAS builds from what git tracks.

## Test on real phones

Nothing below has been checked on a device or simulator. Install a test build with:

```bash
npx eas-cli@latest build --profile preview --platform android   # installable APK
npx eas-cli@latest device:create                                # register an iPhone first
npx eas-cli@latest build --profile preview --platform ios
```

- [ ] Tilt down marks correct and tilt up marks skip, in both landscape directions, on Android **and** iOS.
- [ ] Rotate on every screen: menus follow the phone, the countdown and turn turn sideways by themselves, and the review screen follows the phone again.
- [ ] One tilt marks one word. Walking, laughing or shaking the phone marks nothing.
- [ ] A budget Android phone (no gyroscope, 2 to 3 GB of memory) tilts and runs smoothly.
- [ ] Sounds play with the iPhone silent switch both ways; vibration works.
- [ ] A phone call, notification shade, app switcher and screen lock all pause the turn.
- [ ] Kill the app mid-turn: it offers Resume with the time left.
- [ ] Airplane mode from first launch: everything works, fonts and sounds included.
- [ ] Large text and screen reader settings; a small phone.
- [ ] An iPad and an Android tablet: rotate on the menus, play a full game, and try split screen. Newer Android and iPadOS versions can ignore orientation locks on large screens *(confirm)*.
- [ ] Android back button and gesture on every screen.
- [ ] Splash screen and icon (not testable in Expo Go).

## Content

- [ ] Someone who knows the material reads every file in `src/content/packs/`. Entries were written without checking sources.
- [ ] Look hardest at `politics-history`, `relationships` and the names of real people.

## Icons and splash

| Asset | File | Notes |
|-------|------|-------|
| App icon | `assets/icon.png` | 1024×1024, opaque, as Apple requires |
| Android adaptive | `assets/android-icon-{foreground,background,monochrome}.png` | 1024×1024; monochrome is used by themed icons |
| Splash | `assets/splash-icon.png` on `#0F2A22` | set by the `expo-splash-screen` plugin, 160 wide |
| Play store icon | `docs/store/play-icon-512.png` | 512×512 with alpha |
| Play feature graphic | `docs/store/feature-graphic-1024x500.png` | 1024×500, no alpha |

Recommendations:

- The drum mascot reads well large. Check it at home-screen size: the thin lacing and pattern fade first. A version with no background rings and thicker lines would be bolder.
- Consider dark and tinted iOS variants (`ios.icon` accepts `light`, `dark`, `tinted`).
- If a designer replaces the icon, keep the drum inside the middle two thirds of the Android foreground.

## Build configuration

- `eas.json`: `preview` makes an installable APK; `production` makes the store builds (AAB and IPA). Version numbers are kept on EAS and increase automatically. Change the user-facing `version` in `app.json`.
- Android: Expo SDK 58 targets API 36, which Google Play requires. Activity recognition, storage and overlay permissions are blocked. `INTERNET` remains in the manifest although the game makes no requests.
- iOS: minimum iOS 16.4, built with Xcode 26.4 or later on EAS. Arbitrary network loads are off and the app declares no non-exempt encryption.

```bash
npx eas-cli@latest build --profile production --platform all
npx eas-cli@latest submit --profile production --platform ios
npx eas-cli@latest submit --profile production --platform android
```

The first Android upload is normally done by hand in Play Console before `submit` works *(confirm)*.

## Google Play

- [ ] Personal accounts created after 13 November 2023: run a closed test with **at least 12 testers for 14 days in a row** before applying for production. Start early. ([rule](https://support.google.com/googleplay/android-developer/answer/14151465))
- [ ] Store listing: name, short description (80 characters), full description, icon, feature graphic.
- [ ] At least 2 phone screenshots; for games, at least 3 landscape at 1920×1080 or larger is recommended.
- [ ] Privacy policy URL (publish `docs/PRIVACY.md`) *(confirm)*.
- [ ] Data safety form: no data collected or shared.
- [ ] Content rating questionnaire, target audience (decide whether children are included, which adds rules), no ads.

## App Store

- [ ] App record in App Store Connect with the same bundle ID.
- [ ] iPhone screenshots at 1206×2622 or 1179×2556 (or landscape), and 13-inch iPad at 2064×2752, because `supportsTablet` is on. ([sizes](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications/))
- [ ] App Privacy: "Data Not Collected".
- [ ] Privacy policy URL and support URL *(confirm)*.
- [ ] Age rating questionnaire, category Games (Word or Family), description, keywords.
- [ ] Review note: "Offline party game. No account. Hold the phone to your forehead and tilt to answer."
- [ ] Read any email from Apple after the first upload, including privacy manifest warnings.

## Every release

```bash
npm run typecheck && npm run lint && npm test && npx expo-doctor
```

`npm audit` reports moderate advisories in build tooling and in an SVG parsing dependency. Its suggested fix downgrades Expo, so do not apply it with `--force`.
