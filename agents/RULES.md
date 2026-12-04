# Hush — Hard rules

Any coding agent working in this repo must follow these.

## Product

1. **Android-first.** Ship mute/vibrate scheduling for Android. Do not invent iOS force-mute APIs.
2. **Offline-only for v1.** No accounts, no cloud sync, no analytics SDKs unless explicitly requested.
3. **Quiet schedules** are the core feature: days + time range + silent/vibrate + enable toggles.
4. **Notifications** when quiet starts/ends are **toggleable** in Settings (`notifyOnQuietChange`, default on).
5. Keep the app tiny, fast, and alarm-list simple — no dashboard clutter.

## Native & Expo

6. **Never** claim Expo Go can change ringer mode or DND.
7. Use a **development / production build** for ringer and exact alarms.
8. Use `npx expo install` for Expo-related packages (SDK-aligned versions).
9. **Never hand-edit** generated `android/` or `ios/` — use `app.json` and config plugins (CNG).
10. Exact schedule timing uses AlarmManager-style APIs — **not** `expo-background-task` alone.
11. Before Expo/RN API usage: check `expo` major in `package.json`, then versioned docs / `llms.txt`.

## Quality

12. **TypeScript** is required; prefer strict checking.
13. **Prettier** for formatting; **ESLint** with **import order and grouping**.
14. **Husky + lint-staged**: pre-commit fixes staged files (do not skip hooks casually).
15. Add/update **unit tests** for schedule math and pure logic in the same change.
16. Before done: lint, typecheck, and tests (when present). CI (typecheck / lint / format / test) must stay green.

## Agent docs

17. Canonical guidance lives in **`agents/`** — not `.claude/` or `.cursor/` alone.
18. Read `agents/AGENTS.md`, `agents/SKILLS.md`, and this file before non-trivial work.
19. Point subagents at `agents/` for project context.
