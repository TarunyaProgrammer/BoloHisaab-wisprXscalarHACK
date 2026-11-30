# BoloHisaab — Context Manager

This folder is the **single source of truth** for every AI agent (Antigravity, Cursor, Claude Code, etc.) working on this project.

## Contents

| File | Purpose |
|------|---------|
| `AGENTS.md` | Root project agent instructions — read by every agent first |
| `agents/dev-agent.md` | Backend / infra / DevOps specialist instructions |
| `agents/web-agent.md` | Frontend / voice UI / React specialist instructions |
| `architecture.md` | System architecture decisions and data flow diagrams |
| `state.md` | Current sprint status, what is done, what is next |

## Rules

1. **Never skip this folder.** Every agent reads `AGENTS.md` before touching any file.
2. **Update `state.md`** after completing any task block.
3. **Document decisions in `architecture.md`** — do not leave decisions implicit in code.
4. **Do not commit real API keys.** Use `.example.env` as the template.
