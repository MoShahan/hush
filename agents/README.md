# Agents

Tool-agnostic guidance for any coding agent (VS Code, Cursor, Claude Code, Codex, and others).

**Canonical source for Hush project guidance:** this `agents/` folder - not `.claude/`, not `.cursor/`.

| File                     | Purpose                                                |
| ------------------------ | ------------------------------------------------------ |
| [AGENTS.md](./AGENTS.md) | How to work in this repo (Expo + Hush product context) |
| [SKILLS.md](./SKILLS.md) | Which Expo / EAS skills to load and when               |
| [RULES.md](./RULES.md)   | Hard product and engineering rules                     |

Root [`AGENTS.md`](../AGENTS.md) is only a pointer here for tools that look at the repo root.

Installed Expo skill packages (from `npx skills add expo/skills`) live in [`.agents/skills/`](../.agents/skills/). That folder holds skill content; **this** folder holds Hush-specific instructions.
