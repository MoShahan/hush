# Hush — Agent guide

This is an Expo/React Native **Android-first** app named **Hush**. It schedules quiet windows (silent or vibrate) so users do not forget to mute their phones.

Before non-trivial work, also read:

- [`RULES.md`](./RULES.md)
- [`SKILLS.md`](./SKILLS.md)

## Product

- Recurring quiet schedules: days + start/end time + silent/vibrate
- Home lists schedules; Settings holds permissions and toggles
- Toggleable local notifications when quiet starts/ends
- Offline-only; no accounts; data stays on device

## Expo has changed — do not trust training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — follow its links; never answer Expo API questions from memory alone.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add
npx expo start
npx expo lint
npx tsc --noEmit            # or npm run typecheck when that script exists
npx expo-doctor
npx expo install --fix
```

Run lint and typecheck before declaring any task done. Run tests when the suite exists.

## Navigation & routing

- Use **Expo Router** for all navigation. Routes live in `src/app/`.
- Keep non-route code (components, hooks, utils, services) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit (`eas build`, `eas submit`) and for OTA updates (`eas update`). Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise.

Docs: https://docs.expo.dev/eas/index.md

## Hush-specific native work

- Ringer mode and exact alarms require a **local Expo Module** + **development build** — not Expo Go.
- Never claim Expo Go can change Android ringer / DND.
- Prefer Android-first; do not invent iOS APIs that force system silent/DND.
- Schedule exact times with AlarmManager-style APIs — not `expo-background-task` alone.
- Configure native behavior via `app.json` and config plugins. Never hand-edit generated `android/` or `ios/`.

## Agent guidance location

- Project rules and skill maps live in `agents/` only.
- Do not put the canonical Hush plan or rules only under `.claude/` or `.cursor/`.
- Editor-local config is fine; duplicate product guidance is not.
- **Never add new `README.md` files.** Document in the root `README.md` only (see `agents/RULES.md`).
