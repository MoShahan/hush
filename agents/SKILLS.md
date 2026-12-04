# Hush — Skills map

Load the matching [Expo Skills](https://docs.expo.dev/skills/) before Expo/EAS work. Install into the local agent environment when supported:

```bash
npx skills add expo/skills
```

Installed skill bodies live under `.agents/skills/` (skills CLI convention). **This file** (`agents/SKILLS.md`) is the project’s when-to-use map — keep it updated here. Do not treat `.claude/` or `.cursor/` as the Hush skills index.

## Load first

| Skill           | When                                         |
| --------------- | -------------------------------------------- |
| `expo-overview` | Any Expo, EAS, or `expo-*` task — start here |

## Expo SDK & UI

| Skill                    | When                                                                                       |
| ------------------------ | ------------------------------------------------------------------------------------------ |
| `expo-project-structure` | Scaffolding folders/routes (new layout only; do not reshape an existing app just to match) |
| `expo-router`            | Navigation, modals, headers, typed routes                                                  |
| `expo-design-system`     | Theme tokens, spacing, type, color consistency                                             |
| `expo-native-ui`         | Native-feeling screens, semantic colors, layout                                            |
| `expo-ui`                | Settings toggles, pickers, grouped forms via `@expo/ui`                                    |
| `expo-animation`         | List/toggle motion, haptics                                                                |
| `expo-module`            | Kotlin ringer + AlarmManager Expo Module                                                   |
| `expo-dev-client`        | Development builds for native modules                                                      |
| `expo-upgrade`           | SDK upgrades and dependency alignment                                                      |

## Expo Services (later)

| Skill            | When                                    |
| ---------------- | --------------------------------------- |
| `eas-app-stores` | Play Store / App Store build and submit |
| `eas-workflows`  | CI/CD with Expo Workflows               |
| `eas-update`     | Over-the-air updates                    |

## Notes for Hush

- For ringer/AlarmManager work: load `expo-module` + `expo-dev-client`.
- For Home / Settings UI: load `expo-router` + `expo-design-system` + `expo-ui` / `expo-native-ui` as needed.
- Prefer Expo-recommended modules; check skills before adding third-party deps.
