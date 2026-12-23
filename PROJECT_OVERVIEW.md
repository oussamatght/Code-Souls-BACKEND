# Code Souls: Full Project Overview

> 🥇 **1st place, GDG Hackathon**
>
> This document explains the **whole website**: what it is, how the frontend and backend fit together, what each page does, and **what is finished, what is limited, and what is still missing**.

| Repository | What it is |
|---|---|
| [Code-Souls-BACKEND](https://github.com/oussamatght/Code-Souls-BACKEND) | Express + MongoDB API. It owns all game state, rules, content and grading. See [README.md](README.md). |
| [Code-Souls-FRONTEND-](https://github.com/oussamatght/Code-Souls-FRONTEND-) | Next.js game client. See its `README.md`. |

Progress checklist: [docs/PROGRESS.md](docs/PROGRESS.md).

---

## 1. What is Code Souls?

A **solo RPG that teaches web development**. The Web has been corrupted. The player travels through four worlds, each with a guide NPC. They learn a topic from a short lesson, then prove it in a challenge: a quiz, or real code in an in-browser editor with a live preview.

| # | World | Subject | Level |
|---|---|---|---|
| 1 | Inferno Gate | Internet fundamentals | Beginner |
| 2 | Abyssal Depths | HTML, CSS and responsive design | Intermediate |
| 3 | Scorched Sands | JavaScript and React (plus DOM, async, TypeScript) | Advanced |
| 4 | Eden Protocol | Professional frontend engineering: architecture, security, performance, testing, deployment | Expert |

Each world has **8 stages, 2 guardian bosses and 1 final boss**. That makes **44 challenges** in total: 10 quizzes and 34 code challenges (28 HTML/CSS/JS, 3 TypeScript, 3 React). There are **12 bosses**: the Packet Wraith, Cerberus, the Inferno Lord, the Siren, the Leviathan, the Abyssal Kraken, the Sandworm, the Djinn, the Sun Pharaoh, the Hydra, the Blight and the Null Sovereign.

### The game loop
1. **Choose a world**, then a node on its map. Nodes unlock in order, and the next world unlocks when you defeat this world's final boss.
2. **Read the lesson**, then **start the challenge**. The server starts the clock.
3. **Code stages:**
   - Write code and see the live preview.
   - Run free practice checks.
   - Submit to clear.
4. **Boss fights:**
   - Every submission is a strike.
   - Passing more requirements than before damages the boss. A strike that makes no progress lets the boss hit you, and your HP is real.
   - At 0 HP you lose, unless a Phoenix Feather revives you.
5. **Earn stars (1–3), gold, IQ, diamonds and loot.** The amounts depend on time, hints, damage taken and difficulty, and nothing is random.
6. **Spend rewards** in the store: potions, hint scrolls, time crystals, IQ and gold boosters, equipment with real combat effects, and cosmetics that change your avatar.
7. **Come back daily:**
   - a 7-day reward streak;
   - daily quests;
   - main and side quests;
   - 20 achievements.

---

## 2. How the pieces fit together

```
Browser ──► Next.js (frontend, :3000)
              │  pages, editor, live preview
              │  sandboxed <iframe> runs the player's code (never on the server)
              │
              └─ /api/* rewrite ──► Express API (:5000) ──► MongoDB Atlas
                                     auth (httpOnly cookie)    users, worlds,
                                     rules, grading, store     stages, items
```

- **The backend is authoritative.** The client never sends gold, prices, stars or HP. It sends actions (start, submit, buy, equip, claim) and displays the player state the server returns.
- **Authentication:**
  - The JWT is held in an **httpOnly cookie**.
  - Passwords are bcrypt-hashed.
  - Nothing sensitive is kept in `localStorage`.
- **Content is code:**
  - Worlds, stages, lessons, tests, hints, bosses and items live in the backend's `content/`.
  - `npm run seed` writes them to MongoDB.
  - An admin API can edit them live.
- **Grading:**
  - Quizzes and HTML/CSS requirements are checked **on the server**. Code is parsed, never executed.
  - JavaScript behaviour tests run **in the browser sandbox**, and their results are sent to the server (see section 5).

---

## 3. The website, page by page

| Page | What it does |
|---|---|
| `/` | Landing page: the story and features. Leads to sign up or log in. |
| `/signup`, `/login` | Create an account or sign in. Redirects into the game if you're already signed in. |
| `/intro` | Story intro shown on first visit. It can be skipped and the server remembers that. |
| `/world-selector` | The 4 worlds with lock state, star progress, and the daily-reward banner |
| `/world/[id]` | World map: the path of stages and bosses, node status (locked / available / cleared, with stars), and the guide NPC's dialog |
| `/stage/[id]` | Briefing, lesson, then the challenge. Shows the server timer, hints (paid with a token or a star), consumables, requirement results, and a victory or failure screen with rewards. |
| `/boss/[id]` | The same flow inside a boss arena: boss HP bar, player HP, strike log, taunts, then victory with loot, or defeat |
| `/store` | Buy items. The price and balance are checked on the server. |
| `/inventory` | Use consumables, equip gear and cosmetics (with a live avatar preview). Gear can't be changed mid-challenge. |
| `/quests` | Daily reward calendar, daily/main/side quests with claim buttons, achievements |
| `/profile` | Real stats: clears, stars, success rate, hints, playtime, gold earned, and skill progress by topic |
| `/settings` | Sound, reduced motion, difficulty (changes timers and rewards). Saved on the server. |
| `/learn` | Codex: every lesson from the worlds you've reached, searchable |
| `/arena`, `/multiplayer` | Clearly marked **coming soon**, with no fake data |

---

## 4. Status: what is done

All of the following works end to end against MongoDB. It is covered by 45 backend tests and 45 frontend tests, and was played through in a real browser.

- ✅ **Accounts:** cookie sessions, hashed passwords, rate-limited auth, an admin role, and protected admin routes.
- ✅ **Persistence:** progress, stars, currency, HP, inventory, equipment, buffs, quests, achievements, settings and playtime are saved per player and survive reloads and new logins.
- ✅ **4 worlds of content:** 44 nodes, each with its own lesson, challenge, hints and rewards. Unlocks run through every world.
- ✅ **12 bosses**, each with HP, attack, taunts and loot, plus a final boss per world.
- ✅ **Real grading:**
  - Server-side quiz, HTML and CSS checks.
  - JavaScript/TypeScript/React behaviour tests in a sandboxed iframe.
  - Every code challenge has a reference solution, and tests prove that it passes and that the starter fails.
- ✅ **Server timer and HP:** time limits are enforced by the server, HP regenerates, bosses deal damage, and armor reduces it.
- ✅ **Store and inventory with real effects:**
  - Potions heal.
  - Hint scrolls give hint tokens.
  - Time crystals add time.
  - Boosters multiply rewards.
  - Equipment changes damage, time and gold.
  - Cosmetics change the avatar.
- ✅ **Quests, achievements and the daily reward**, all tracked by the server.
- ✅ **In-game hints** with no `alert()`.
- ✅ **Working settings:** sound effects, reduced motion and difficulty.
- ✅ **Codex** of unlocked lessons, and a **profile** computed from real data.
- ✅ **Code quality:**
  - Strict TypeScript with no ignored build errors.
  - ESLint clean.
  - Unused dependencies removed (the frontend went from 69 runtime packages to 12).
  - Next.js upgraded to 16.5 and `npm audit` clean.
  - Page titles set.
  - Assets renamed.
  - No CDN dependencies at runtime.

### Issues from the previous version of this document

| Old issue | Status |
|---|---|
| Frontend not connected to the backend | ✅ Every page uses the API through the `/api` proxy |
| Nothing saved; plain-text passwords in `localStorage` | ✅ Saved in MongoDB; bcrypt; httpOnly cookie |
| No content in the DB; every stage the same | ✅ 44 unique nodes, seeded |
| Code checking by text search and random boss checks | ✅ Real parsing and sandboxed tests, no randomness |
| No progression; bosses only in World 1 | ✅ Unlocks across all 4 worlds; 12 bosses |
| Two conflicting world datasets | ✅ One source: backend `content/` |
| Missing images; auto-generated file names | ✅ All references resolve; files renamed (`world-hell.gif`, …) |
| Fake profile, settings that do nothing, unused HP, store without effects, `alert()` hints | ✅ All real |
| Any user could edit content through the API | ✅ Admin role required |
| Unused packages, two Next configs, `ignoreBuildErrors`, "Create Next App" title | ✅ Fixed |
| JWT secret fell back to `'secret'`; no input validation | ✅ Required secret; zod everywhere |

---

## 5. Known limitations (honest list)

1. **JavaScript behaviour tests are client-reported.**
   - HTML/CSS checks and quizzes are graded on the server, but JS tests (clicks, events, rendering) run in the player's browser and the server receives only pass/fail.
   - Someone calling the API by hand could fake those results.
   - The proper fix is a separate, isolated code-runner service (for example a container or a locked-down worker). That is deliberately **not** built into the API, because the API must never execute untrusted code.
2. **No admin UI.** Content can be edited through `/api/admin/*` or in `content/` followed by a re-seed, but there are no screens for it.
3. **Account features:** there is no password reset, email verification or refresh tokens. A session lasts `JWT_EXPIRES_IN` (7 days by default).
4. **Audio:** short synthesized sound effects only. There is no music.
5. **Art:**
   - The player avatar is one sprite, tinted and decorated by equipped cosmetics.
   - Bosses and items use icons rather than illustrated sprites.
   - Some pixel-art sprites in `public/images/sprites/` are unused because they have opaque backgrounds.
6. **Mobile:** the layout is responsive, but writing code on a phone is cramped. The game is designed for desktop.
7. **Database name:** the current `DATABASE_URL` has no database name, so data is in the `test` database. Add a name (for example `/codesouls`) and re-seed before going live.

## 6. Not implemented yet (by design, solo first)

- **Multiplayer** (1v1, team battles): needs WebSockets, matchmaking, rooms and server-side race state.
- **Arena and leaderboard:** needs a rating system and ranking endpoints. Both pages currently say "coming soon".
- **Deployment:**
  - The frontend can go to Vercel with `BACKEND_URL` set.
  - The backend needs a Node host (Render, Railway, Fly…) with the `.env` variables.
  - Neither is configured yet.

## 7. Suggested next steps

| Step | Task |
|---|---|
| 1 | Deploy: backend on a Node host, frontend on Vercel with `BACKEND_URL`; set a database name and re-seed |
| 2 | An isolated JS test runner, so behaviour tests are verified by the server too |
| 3 | Password reset and email verification |
| 4 | Leaderboard (weekly stars and fastest boss clears), then the arena |
| 5 | Multiplayer with Socket.io |
| 6 | Admin content editor UI; boss and item artwork; music |

---

## 8. Running everything locally

```bash
# Backend
git clone https://github.com/oussamatght/Code-Souls-BACKEND.git
cd Code-Souls-BACKEND
npm install
cp .env.example .env          # add DATABASE_URL and JWT_SECRET
npm run seed                  # load the worlds, stages and items
npm run dev                   # http://localhost:5000

# Frontend (in another terminal)
git clone https://github.com/oussamatght/Code-Souls-FRONTEND-.git
cd Code-Souls-FRONTEND-
npm install
cp .env.example .env.local    # BACKEND_URL=http://localhost:5000
npm run dev                   # http://localhost:3000
```

Open <http://localhost:3000>, sign up, and play.

**Checks:** run `npm test` in the backend. In the frontend, run `npm run check` (typecheck, lint, tests) and `npm run build`.
