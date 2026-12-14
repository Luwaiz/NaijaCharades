# Naija Charades: Architecture

Status: approved. Foundation, engine, screens and core gameplay were built on 2026-12-13.

Target: Expo SDK 58 (`expo ~58.1.3`, React Native 0.88, React 19.3), TypeScript, offline only, no accounts.

## 1. Product shape

**Core loop:** set up sides → pick categories and rules → one player holds the phone to their forehead → the others act out the card → tilt to record it → review the turn → scoreboard → repeat → winner.

**Play style:** forehead and tilt. The **holder** is the guesser and cannot see the screen. Their teammates see the card and act it out without saying it.

| Gesture | Result |
|---------|--------|
| Tilt down (screen towards the floor) | **Correct** |
| Tilt up (screen towards the ceiling) | **Missed** |
| Return to upright | Ready for the next card |

**Modes**

- **Teams:** 2–4 teams. The holder rotates within each team.
- **Everyone for themselves:** each player is a side of one and takes a turn as holder while the others give clues.

Each turn records only the holder's side's **correct** and **missed** cards. Clue givers are not credited, and missed cards cost nothing. Standings rank sides by correct cards.

Internally both modes use one concept, a `Side` with one or more players, so the engine has a single code path.

## 2. Major technical decisions

| # | Decision | Why | Trade-off |
|---|----------|-----|-----------|
| 1 | The game engine is pure TypeScript: `reduce(state, command) => state`. No React, Expo, Zustand, timers or `Date.now()` inside it. | Rules are testable in milliseconds without a device. | One extra layer between UI and rules. |
| 2 | The timer stores a **deadline** (`endsAt`), not a decrementing counter. | Interval ticks drift and stall. A deadline stays correct, and pause just stores `remainingMs`. | The engine needs `now` passed in with each timed command. |
| 3 | Scores are **derived** from turn results, never stored as counters. | Undo and end-of-turn corrections cannot desync the score. | Recalculated on read, which is trivial at this size. |
| 4 | The whole match runs on **one route** that renders by engine phase. | The engine is the only source of truth. The back gesture cannot reopen a finished turn or reveal a card. | Transitions between phases are animated by hand. |
| 5 | An active match is persisted after every command. | A phone call or app kill does not lose the game. | Frequent small writes. |
| 6 | The match **copies** its cards at creation; history copies names and card text. | Editing or deleting a pack never breaks a match or past record. | Some duplication. |
| 7 | AsyncStorage, reached only through one adapter module. | It is the requested store. History is capped, so size is manageable. | No queries. If history must grow, swap the adapter to `expo-sqlite/kv-store`. |
| 8 | Built-in content is JSON files bundled in the app, checked by tests. | Offline from first launch, easy to extend, no import step. | New content ships with an app or OTA update. |
| 9 | Own small component kit with `StyleSheet` and theme tokens. | The game needs a distinctive look; a UI library would be fought more than used. | More components to write. |

### Tilt input

- A pure function turns motion samples into `correct` or `missed` gestures. It fires once per tilt and re-arms only after the phone returns to upright, so one movement cannot mark two cards. Thresholds live in one place.
- It reads the plain `Accelerometer`, because `DeviceMotion` on Android also requires a gyroscope, which many budget phones lack. Android and iOS report opposite signs, so `engine/tilt.ts` normalises them.
- `services/motion.ts` is the only code that touches the sensor. The gesture becomes an ordinary `MARK` command, so the game rules know nothing about sensors.
- If the sensor is unavailable or silent, tapping the right half means correct and the left half skip. This also allows play on a simulator. The gameplay screen has no answer buttons and shows the word alone, with no hints. A marked word is final.
- A turn's countdown begins only once the phone is held upright.
- The holder cannot see the screen, so each result has its own sound and vibration.
- Tilt direction and thresholds must be calibrated on real Android and iOS phones.

## 3. Folder structure

```
src/
  app/                  # Expo Router screens only: they arrange feature components
  features/
    app/                # intro, crash screen, error banner
    home/               # brand, mode grid
    setup/              # team and player lists, pack grid, rules, starting a match
    game/
      PhaseView.tsx     # picks the screen for the current phase
      phases/           # Ready, Playing, Paused, Review, Scoreboard, Finished
      components/       # pieces those screens are built from
      hooks/            # turn clock, marking answers, landscape, leaving the game
    packs/  history/  leaderboard/  settings/
    score/              # ScoreRow, used by the game and by history
  ui/                   # shared building blocks, one component per file
  stores/               # saved state (zustand), and config.ts: choices to a match configuration
  engine/               # pure game logic
  content/              # one JSON file per category
  services/             # the only code that touches sensors, sound, haptics and the clock
  theme/                # colours, spacing, type
```

Dependency direction: `app → features → ui / stores / services → engine`. `engine` imports nothing outside itself. `ui` knows nothing about the game's rules or stores, apart from reading the reduced-motion setting.

Where new code goes: a component used by one feature lives in that feature; once a second feature needs it, move it to `ui/` (if it is generic) or to its own shared folder like `features/score/`.

## 4. Navigation

Lifetime stats are shown at the top of `/history`. Quick Play goes straight from home to `/game`.

A single root **Stack**, no tabs. A party game has one primary action (Play), and everything else is secondary.

```
/ (home)
├─ /setup/mode → /setup/categories → /setup/teams → /setup/rules → /game
├─ /game           ready ⇄ playing ⇄ paused → review → scoreboard → finished
├─ /packs → /packs/[packId]
├─ /history → /history/[matchId]
├─ /categories → /setup/mode
├─ /leaderboard
├─ /settings
└─ /onboarding     first launch and "How to play"
```

- Home shows **Resume game** when an unfinished match exists.
- `/game` disables the swipe-back gesture and intercepts back with `usePreventRemove`, showing "End this game?".
- `/game` is landscape for the whole match; other screens are portrait. `app.json` `orientation` changes from `portrait` to `default` to allow this. iPad also needs `ios.requireFullScreen`, and iOS 27+ may still refuse a lock, so layouts must survive either orientation.
- `/game` redirects home if there is no active match.
- SDK 58 rules: import from `expo-router`, never `@react-navigation/*`; navigate with `useRouter()` and complete hrefs.

## 5. State management

Five small Zustand stores, so a timer or card change does not re-render unrelated screens.

| Store | Holds | Persisted |
|-------|-------|-----------|
| `settings` | sound, haptics, reduced motion, default rules | yes |
| `setup` | draft sides, selected packs, rules; remembers last group | yes |
| `match` | the active `MatchState` and `dispatch(command)` | yes |
| `history` | finished matches (latest 50), lifetime stats | yes |
| `packs` | custom packs, recently seen card ids (latest 500) | yes |

Conventions:

- The `match` store holds no rules. `dispatch` calls the engine reducer and saves the result.
- Screens subscribe with narrow selectors.
- The seconds display is local component state computed from `endsAt`. It is never written to a store.
- Every persisted store has a `version` and a `migrate` function from day one.
- AsyncStorage loads asynchronously, so the splash screen stays up until all stores have hydrated.

## 6. Game engine

```
             START_TURN             TIME_UP
   ready ─────────────▶ playing ───────────▶ review
     ▲                   │    ▲                 │ CONFIRM_TURN
     │             PAUSE ▼    │ RESUME          ▼
     │                    paused            scoreboard ──▶ finished
     └────────────────── NEXT_TURN ─────────────┘
```

- **Illegal commands are ignored** (a late tap after time-up changes nothing). A `MARK` with `now >= endsAt` is treated as time-up.
- **No double scoring:** after a mark, further marks are ignored for 600 ms (`lockedUntil`).
- **Time-up:** the card on screen is recorded as `missed`. The team can flip it to `correct` during reviewThe team can flip it to `correct` during review if the answer beat the buzzer.
- **Timing:** turns use a monotonic clock (`performance.now()`), so changing the phone's time has no effect.
- **Backgrounding:** the UI sends `PAUSE` when the app leaves `active`, dated to the last timer tick. A silence of over 1.5 s between ticks counts as a suspension, so no time is lost even if the event arrives late. A restored match opens paused. Resuming repeats the 3-2-1 countdown.
- **Deck:** shuffled once from a seed, unseen cards first, one card per word across packs. A card never appears twice in a match. Using the last card ends the turn, and then the match.
- **Rotation:** side = `turnIndex % sides`; holder = that side's next player in order.
- **Ending:** after N full rounds, or when a target number of correct cards is reached, checked only at the end of a round so every side gets equal turns. A tie for first triggers a sudden-death round among the tied sides. If the cards run out, the leader wins, and tied leaders draw. A draw counts as nobody's win. The rules screen warns when the chosen cards may not last.
- **Saving results:** when the phase becomes `finished`, the match is added to history once, keyed by match id. History and lifetime stats share one store so they are written together.

## 7. Data models

The types live in [`src/engine/types.ts`](../src/engine/types.ts), which is the single source of truth.

| Type | Purpose |
|------|---------|
| `Card`, `Pack` | Words and the packs that group them. Ids are stable. |
| `Player`, `Side` | A team, or a single player in individual mode. |
| `Rules`, `MatchConfig` | Turn length, end condition, skip limit, chosen packs. |
| `MatchState`, `Phase`, `Command` | The running match and everything that can change it. |
| `MatchRecord`, `Tally`, `LifetimeStats` | History and statistics. |

## 8. Content storage

| Data | Where | Notes |
|------|-------|-------|
| Built-in packs | `src/content/packs/*.json` | Read-only, bundled. 17 categories, short words and names only. Format and writing rules in [`src/content/README.md`](../src/content/README.md). |
| Custom packs | AsyncStorage | Same `Pack` shape. Limits: 30 packs, 200 cards each, 60 characters per card. |
| Active match | AsyncStorage `nc:match` | Cleared when finished or abandoned. |
| History and stats | AsyncStorage `nc:history` | Latest 50 matches; lifetime totals are kept separately from the list, so trimming does not reduce them. |
| Settings, setup | AsyncStorage | Small. |

The limits keep each stored value well under Android's roughly 2 MB per-entry read limit for AsyncStorage.

**Content guidelines:** names and titles only (no celebrity photos, song lyrics or audio clips); no cards that mock ethnic groups or religions or make claims about real people. Pidgin and slang cards need review by someone who uses them. Some cards are hard to act without speaking, so each needs a playtest and a difficulty rating. All Nigerian content is reviewed for accuracy and tone before release.

Out of scope for v1: sharing or importing packs, cloud sync, online play.

## 9. Libraries

Install with `npx expo install`, and only in the phase that needs each one. Versions below are SDK 58's compatible versions.

| Need | Library | Version |
|------|---------|---------|
| Navigation | `expo-router`, `react-native-screens`, `react-native-safe-area-context`, `expo-linking`, `expo-constants` | ~58.1.0 and peers |
| State | `zustand` | 5.x |
| Persistence | `@react-native-async-storage/async-storage` | 2.2.0 |
| Animation | `react-native-reanimated`, `react-native-worklets` | 4.7.1, 0.13.0 |
| Feel | `expo-haptics`, `expo-audio` (with `expo-asset`), `expo-keep-awake` | SDK 58 |
| Look | `expo-linear-gradient`, `expo-font`, `expo-splash-screen` | SDK 58 |
| Tilt | `expo-sensors` (`Accelerometer`), `expo-screen-orientation` | ~58.0.5, ~58.0.4 |
| IDs | `expo-crypto` (`randomUUID`) | ~58.0.9 |
| Tests | `jest-expo`, `@testing-library/react-native` (v14+) | ~58.0.16 |

Deferred until needed: `react-native-gesture-handler` (swipe to answer), `react-native-svg` (timer ring, if the view-based version is not good enough), `lottie-react-native` (celebrations).

Not using: Redux, React Query (no server), a UI component library, a database.

## 10. UI direction

- **Palette:** deep green, warm yellow, coral and cream, with Ankara-inspired geometric patterns. Avoid a flag-only green and white look.
- **Voice:** light Pidgin in headings and celebrations ("Oya, start!", "Time don finish!"), plain English for rules and settings.
- **Card legibility:** very large text, high contrast, readable from across a room.
- **Motion:** card flip on reveal, timer ring that warms in colour, a shake in the last 5 seconds, confetti for the winner. Honour the reduced-motion setting.
- **Accessibility:** 48 dp minimum targets, colour never the only signal, haptics alongside sound.
- **Orientation:** the app follows how the device is held, except for the countdown and the turn itself, which lock landscape because the phone is on a forehead. A game mixes at most four packs.
- **Screen sizes:** `theme/scale.ts` gives one scale factor from the screen's short side: 0.88 under 360 points, 1 for phones, up to 1.5 for tablets (600 points and over). `Txt`, icons and artwork apply it themselves; other fixed sizes use `s()` from `ui/responsive.ts`. Tablets also get wider columns, more grid columns and a two-column home screen in landscape. Layouts must still work if a device ignores an orientation lock.

## Performance and failure handling

- The gameplay screen re-renders only when the second or the card changes. The time bar animates on the UI thread, and the screen has no patterned backdrop.
- Long lists animate only their first rows, and confetti stops after a few falls.
- `safeStorage` never throws. Unreadable data is copied to \`<key>:corrupt\`, reset, and reported in a banner.
- A root error boundary offers retry, or discarding the current game.
- Settings hold the default rules used by Quick Play and new games.

## Game modes

All seven modes run on the one engine. [`src/engine/modes.ts`](../src/engine/modes.ts) defines who holds the phone, who scores, the setup steps and the rules shown to players. [`src/engine/turn.ts`](../src/engine/turn.ts) decides what applies to each turn.

| Mode | Sides | Phone | Special rule |
|------|-------|-------|--------------|
| Classic | teams | forehead | none |
| Quick Play | 2 set teams | forehead | 3 random categories, default rules |
| Everyone Plays | 2 to 8 players | faces the actor | the actor scores |
| Category Challenge | teams | forehead | exactly one category |
| Difficulty Challenge | teams | forehead | 3 or 6 rounds, Easy to Hard; sudden death is Hard |
| Custom Game | teams | forehead | difficulty filter |
| Party Mode | teams | forehead | 4 random categories and a twist per round |

**Scoring:** 1 point per correct word, nothing for skips. Only Party twists change it: Double points (2 per word) and Bonus round (+3 for 5 or more). Winners, target scores and rankings use points.

This table replaces the earlier two-way teams/individual switch.

## 11. Roadmap

Each phase ends with lint and typecheck passing.

| Phase | Work | Done when |
|-------|------|-----------|
| 0. Foundation | Convert to TypeScript, add Expo Router (`main: expo-router/entry`, `scheme`, plugin), remove `App.js` and `index.js`, set up tests and theme | App boots to a home screen on a device |
| 1. Engine | Types, reducer, deck, rotation, selectors, tests | A full match can be simulated in tests, including tie, pause and deck exhaustion |
| 2. Playable game | First a tilt spike on real phones, then setup screens, `/game` phases, tilt and tap input, result sounds and vibration, three starter packs, match persistence | A group can finish a match by tilting on both Android and iOS, and resume it after killing the app |
| 3. Records and settings | History, stats, settings, migrations | Results survive restarts and match the scoreboard |
| 4. Custom packs | Create, edit, delete, play | A custom pack can be used in a match |
| 5. Polish | Animation, richer sound and haptics, fonts, final icon and splash | Playtested with a real group |
| 6. Release | Full content review, accessibility pass, small/large device checks, EAS builds | Store-ready builds |

## 12. Product decisions

Decided 2026-12-13:

1. **Play style:** forehead and tilt.
2. **Scoring:** record correct and missed cards for the holder's side only.
3. **Content:** Nigerian cards are reviewed for accuracy and tone before release. The reviewer is not yet named.
