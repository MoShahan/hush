# Hush

Android-first app that puts your phone on **silent** or **vibrate** during schedules you set — work hours, class, sleep — so you do not have to remember.

Offline-only. No accounts. Data stays on the device.

## Stack

- [Expo](https://expo.dev) SDK 58 · [Expo Router](https://docs.expo.dev/router/introduction/) · TypeScript · React Native

Changing ringer mode needs native Android APIs, so **Expo Go is not enough**. Use a [development build](https://docs.expo.dev/develop/development-builds/introduction/) once the ringer module is in place.

## Screens

| Screen   | Purpose                                       |
| -------- | --------------------------------------------- |
| Home     | List of quiet schedules                       |
| Settings | Permissions, notifications toggle, appearance |

## Get started

```bash
npm install
npx expo start
```

Then open an Android emulator, a device, or press `a` in the terminal.

Useful scripts:

```bash
npm run lint
npm run typecheck
npm test
npx expo run:android
```

EAS profiles (`eas.json`): `development` (dev client), `preview` (internal APK), `production` (Play Store AAB).

```bash
npx --yes eas-cli@latest build -p android --profile development
```

## Project layout

```text
src/app/          Expo Router screens
src/components/   Shared UI
src/constants/    Theme tokens
src/hooks/        Shared hooks
src/services/     Pure logic (schedules, etc.)
src/stores/       Persistence / app state
src/types/        Shared TypeScript types
src/modules/      Native module JS bridges
src/providers/    React context providers
agents/           Tool-agnostic agent guidance (AGENTS, SKILLS, RULES)
website/          Static marketing landing page (GitHub Pages)
```

## Brand

Logo mark: headphones forming an **H**, with fading quiet sound arcs.

| Asset                       | Path                                                         |
| --------------------------- | ------------------------------------------------------------ |
| SVG mark                    | [`assets/brand/hush-mark.svg`](./assets/brand/hush-mark.svg) |
| App icon                    | [`assets/images/icon.png`](./assets/images/icon.png)         |
| Adaptive / splash / favicon | under [`assets/images/`](./assets/images/)                   |
| Website favicon + logos     | under [`website/images/`](./website/images/)                 |

## Marketing website

Static landing page in [`website/`](./website/) - HTML/CSS/JS, no app build step.

**Live:** [https://MoShahan.github.io/hush/](https://MoShahan.github.io/hush/)

Preview locally:

```bash
npx --yes serve website
```

Deploy: pushes that touch `website/` or `.github/workflows/pages.yml` on `main` run the **Deploy website** workflow. One-time repo setup: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

## License

See [LICENSE](./LICENSE).
