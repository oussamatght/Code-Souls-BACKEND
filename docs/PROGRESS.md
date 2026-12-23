# Code Souls: Completion Progress

Branch: `feature/solo-game` in both repositories (backend and frontend). Not merged into `main` yet.

## Phase 1–2 · Backend foundation and integration
- [x] Config validation, required JWT secret, helmet, JSON-only mutations, central errors, logging
- [x] httpOnly cookie auth (plus Bearer for API clients), admin role, rate-limited auth
- [x] Persistent player model: stats, progress, inventory, equipment, buffs, achievements, quests, settings, playtime
- [x] Optimistic concurrency against double rewards and double purchases

## Phase 3 · Content
- [x] 4 worlds × (8 stages + 2 guardians + 1 final boss) = 44 nodes with lessons, challenges, tests and hints
- [x] 29 items, 20 achievements, main/side/daily quests, daily reward calendar
- [x] Reference solution for every code challenge; tests prove each passes and each starter fails
- [x] Quiz options shuffled deterministically (no "always B")
- [x] Idempotent seed (`npm run seed`); Atlas seeded

## Phase 4 · Gameplay systems (server)
- [x] Validation engine: HTML/CSS parsed, never executed; JS tests from the browser sandbox; only editable files graded
- [x] Server clock, hints, stars, deterministic rewards, unlocks, HP, boss strikes, revive
- [x] Store, inventory and equipment effects, daily reward, quests, settings, codex endpoint
- [x] 45 backend tests passing

## Phase 4–5 · Frontend
- [x] Clean dependencies and config; remove duplicate data and fake systems; strict TS, no ignored errors
- [x] Next.js 16.5 upgrade; `npm audit` clean
- [x] API client and player context (cookie session through the Next.js `/api` proxy)
- [x] Sandbox runtime (web / ts / react) with self-hosted vendor files
- [x] World selector, world map with NPC intro, stage page (lesson, then challenge), boss arena
- [x] Store, inventory, profile, quests and daily reward, settings, codex, coming-soon arena/multiplayer
- [x] Page titles; assets renamed; template placeholders removed
- [x] Build, typecheck, lint and 45 tests clean

## Phase 6 · QA and docs
- [x] Browser walkthrough in Chrome:
  - signup and the intro;
  - World 1 quiz stage;
  - Packet Wraith boss (strike, damage, victory, loot);
  - React stage (Babel and React in the sandbox, 5/5 checks, clear);
  - store purchase;
  - equipping a cosmetic (the avatar changes);
  - daily reward and quest claims;
  - settings persistence;
  - codex and profile.
  - No console errors.
- [x] README.md and PROJECT_OVERVIEW.md (backend) and README.md (frontend) rewritten

## Remaining (see PROJECT_OVERVIEW.md §5–7)
- [ ] Merge `feature/solo-game` into `main` in both repos (needs the owner's go-ahead)
- [ ] Deploy (backend host and Vercel `BACKEND_URL`); add a database name to `DATABASE_URL` and re-seed
- [ ] Isolated JS test runner so behaviour tests are verified by the server too
- [ ] Password reset and email verification; admin UI; leaderboard, arena, multiplayer
