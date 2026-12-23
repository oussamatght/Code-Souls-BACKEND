# Code Souls: Backend

The authoritative game server for **Code Souls**, a solo RPG that teaches web development (🥇 1st place, GDG Hackathon). Players clear stages and fight bosses by writing real HTML, CSS, JavaScript, TypeScript and React.

The server owns every number that matters: currency, HP, stars, rewards, unlocks, inventory and timers. The frontend only displays the state the server returns.

- **Frontend repo:** https://github.com/oussamatght/Code-Souls-FRONTEND-
- **Whole-project overview** (what works, what is missing): [PROJECT_OVERVIEW.md](PROJECT_OVERVIEW.md)
- **Completion checklist:** [docs/PROGRESS.md](docs/PROGRESS.md)

**Stack:** Node.js 22, Express 5, Mongoose 9 (MongoDB Atlas), zod, bcryptjs, JWT in an httpOnly cookie, helmet, express-rate-limit, linkedom and postcss for grading. Tests use Jest, supertest and mongodb-memory-server.

---

## 1. Project structure

```
config/        env.js (validated env vars), db.js (Mongo connection)
content/       Game content as code. It is the source for the seed.
  worlds.js      4 worlds, each with its guide NPC
  stages/        world1–4.js: 44 nodes (stages, guardian bosses, final bosses)
  items.js       29 store items
  achievements.js, quests.js
  helpers.js     stage(), boss(), q() builders (q() shuffles quiz options deterministically)
  solutions.js   Reference solutions for every code challenge. Tests only, never served.
models/        User, World, Stage, StoreItem
services/
  data.js        In-memory content cache (invalidated by admin edits)
  rules.js       Pure game rules: stars, rewards, HP regen, unlocks, difficulty, loadout
  validator.js   Server-side grading: quizzes and static HTML/CSS checks
  play.js        Attempt lifecycle: start, hint, check, submit, boss strikes, abandon
  shop.js        Store, inventory, equipment, daily reward, quest claims
  player.js      Public player view, optimistic-concurrency save helper
  summary.js     Stats derived from progress (profile, quests, achievements)
routes/        auth.js, game.js, admin.js
middleware/    auth (cookie/Bearer + admin), validate (zod), errorHandler
scripts/       seed.js, make-admin.js
tests/         auth, gameplay, seed and validator suites
```

## 2. Setup and running

```bash
npm install
cp .env.example .env      # then fill in DATABASE_URL and JWT_SECRET
npm run seed              # upsert worlds, stages and items into MongoDB (idempotent)
npm run dev               # nodemon on http://localhost:5000
```

| Script | What it does |
|---|---|
| `npm run dev` / `npm start` | Start the API (nodemon / node) |
| `npm run seed` | Write `content/` into MongoDB. Safe to re-run; it updates in place. Run it again after changing anything in `content/`. |
| `npm run make-admin -- <email>` | Give an existing account the admin role |
| `npm test` | Run the Jest suites against an in-memory MongoDB (Atlas is not needed) |

`GET /api/health` returns `{ status, db }`.

## 3. Environment variables

Copy `.env.example` to `.env`. **Never commit `.env`.**

| Variable | Required | Default | Notes |
|---|---|---|---|
| `DATABASE_URL` | yes | none | MongoDB connection string. Add a database name after `/` or Mongo uses `test`. |
| `DATABASE_NAME` | no | none | Overrides the database named in `DATABASE_URL`. Production uses `codesouls`. |
| `JWT_SECRET` | yes | none | The server refuses to start without it. It must be at least 32 characters in production. |
| `JWT_EXPIRES_IN` | no | `7d` | Session lifetime |
| `PORT` | no | `5000` | |
| `NODE_ENV` | no | `development` | `production` turns on secure cookies |
| `CLIENT_URLS` | no | localhost:3000 and the Vercel URL | Comma-separated CORS origins |
| `COOKIE_SAMESITE` | no | `lax` | Keep `lax` when the frontend proxies `/api` (recommended). Use `none` together with `COOKIE_SECURE=true` only if the browser calls the API cross-site. |
| `COOKIE_SECURE` | no | `true` in production | |
| `ADMIN_EMAILS` | no | empty | Emails that get the admin role at signup |
| `LOG_LEVEL` | no | `info` | |

## 4. Data models

- **User:**
  - name, email, bcrypt password hash, role.
  - `stats`: HP / maxHp / hpUpdatedAt, IQ, gold, diamonds, hint tokens, level.
  - `progress[]`: per-node stars, best time, attempts, clears.
  - `inventory[]`, `equipped` (weapon / armor / accessory / skin / aura), `buffs[]` (charged boosters).
  - `achievements[]`, `quests`, `daily` counters, `dailyReward` streak.
  - `settings`: sound, reduced motion, difficulty.
  - `flags` (intro seen, NPC dialogs seen), playtime.
  - `activeAttempt`: the one challenge in progress, with its server clock.
  - The document version (`__v`) is checked on every save.
- **World:** slug, order, name, theme, guide NPC, story.
- **Stage:**
  - slug, world, order, kind (`stage` or `boss`), lesson, tags, rewards.
  - `challenge`: `quiz` or `code`; editors, runtime, starter files, tests, hints, par time, time limit.
  - `boss` (bosses only): name, HP, attack, taunts, lines.
- **StoreItem:** slug, category (consumable / booster / equipment / cosmetic), price (gold or diamonds), rarity, `effect`.

## 5. API reference

Everything is under `/api`. Every route except signup, login and health needs a session. Bodies are JSON and are validated with zod.

### Auth: `/api/auth`
| Method | Path | |
|---|---|---|
| POST | `/signup` | `{ name, email, password (≥ 8) }`. Sets the `cs_token` httpOnly cookie. Rate limited. |
| POST | `/login` | `{ email, password }`. Rate limited. |
| POST | `/logout` | Clears the cookie |
| GET | `/me` | The current player |

### Game: `/api`
| Method | Path | |
|---|---|---|
| GET | `/worlds`, `/worlds/:slug` | World list with lock state, and the world map with node status |
| GET | `/stages/:slug` | Lesson and challenge. Tests are not included; checks are listed by label only. |
| GET | `/codex` | Lessons from every unlocked world |
| POST | `/play/:slug/start` | Start or resume an attempt. The server records `startedAt`. |
| POST | `/play/:slug/check` | Grade without committing (practice run) |
| POST | `/play/:slug/hint` | Reveal the next hint. It costs a hint token or a star. |
| POST | `/play/:slug/submit` | Grade and commit. Stages clear or fail; bosses take a strike. |
| POST | `/play/:slug/abandon` | Leave the attempt |
| GET | `/store` · POST `/store/buy` | `{ item, qty }`. The price is checked against the server catalogue. |
| POST | `/inventory/use`, `/inventory/equip`, `/inventory/unequip` | Use or equip an item |
| GET | `/player` · PATCH `/player/settings` · POST `/player/flags`, `/player/heartbeat` | Player state. The heartbeat accrues playtime. |
| POST | `/player/daily-reward` | Claim today's reward (7-day streak calendar) |
| GET | `/quests` · POST `/quests/:key/claim` | Main, side and daily quests plus achievements |

### Admin: `/api/admin` (admin role only)
CRUD for `/worlds`, `/stages` and `/items` (by slug), plus `GET /stats`. Edits invalidate the content cache. There is no admin UI yet.

## 6. Game rules (all server-side)

- **Unlocks:**
  - Nodes unlock in order inside a world.
  - World *n + 1* unlocks when world *n*'s final boss is defeated.
- **Timer:**
  - The server stores `startedAt` and rejects submissions past the limit, with a few seconds of grace.
  - Difficulty scales the time limit: easy ×1.5, normal ×1, hard ×0.75.
  - Equipment can add bonus seconds.
- **Stars:**
  - Stages: 3 stars, minus one for going over par time, one for using hints, and one for partial credit.
  - Bosses: 3 stars, minus one for taking damage, and one for using hints or going over par.
  - The minimum is 1.
- **Rewards:**
  - Deterministic: base rewards × star ratio × difficulty, plus equipment and booster bonuses.
  - Replays pay a small practice amount; only improvements pay in full.
  - Nothing is random.
- **HP:**
  - Regenerates 1 point every 3 minutes.
  - Clearing heals 5 (stage) or 25 (boss).
  - Potions heal.
- **Bosses:**
  - Each submission is a strike.
  - Passing more checks than your best so far damages the boss in proportion. Otherwise the boss hits back for its attack value, reduced by armor.
  - At 0 HP a Phoenix Feather revives you at 50% HP; without one you are defeated.
- **Concurrency:** every mutation re-reads the user and saves with a version check. Two parallel buy or submit requests cannot both succeed.

## 7. How code challenges are graded

The server **never executes player code**. There are two kinds of check:

| Kind | Where it runs | Trust |
|---|---|---|
| `html` / `css` checks: DOM queries, attributes, CSS rules and values | On the server. HTML is parsed with linkedom and CSS with postcss; neither is executed. | Authoritative |
| `js` checks: behaviour tests (click this, expect that) | In the player's browser, inside a sandboxed iframe (`allow-scripts` only, no same-origin). Only pass/fail is sent to the server. | **Client-reported** |

Only the files a challenge marks as editable are taken from the submission; the rest come from the starter. A CSS-only stage therefore can't be passed by editing its HTML.

**Known limitation:** a player who calls the API directly can claim a `js` check passed. The fix is an isolated execution service (a container or worker sandbox) that re-runs the JS tests. That is deliberately not done inside this API process, because it must never run untrusted code. Every HTML/CSS check and every quiz is graded on the server.

## 8. Security

- Passwords are bcrypt-hashed. The JWT lives in an httpOnly, SameSite cookie (Bearer tokens are also accepted for API clients).
- helmet is enabled, auth routes are rate limited, request bodies are capped at 300 kB, and every input is validated with zod.
- Players can only read and change their own document; there are no user-id parameters.
- Prices, rewards, HP and currency are computed only on the server. The client never sends amounts.
- Content responses never include test code, quiz answers or reference solutions.

## 9. Connecting the frontend

The frontend proxies `/api/*` to this server through a Next.js rewrite (`BACKEND_URL`). The browser therefore sees a first-party cookie and CORS doesn't apply. For local development, run this API on `:5000` and the frontend on `:3000`. If you deploy the API on a different site without the proxy, set `COOKIE_SAMESITE=none`, `COOKIE_SECURE=true` and `CLIENT_URLS`.

## 10. Testing

```bash
npm test
```

There are 45 tests in 4 suites. Among other things they prove:
- **auth and the cookie session;**
- **seed idempotency;**
- **the full gameplay loop:** unlocks, the server timer, stars, rewards, boss strikes and revive, the store (including ignored client-sent prices), equipment effects, quests, the daily reward, settings and the codex;
- **content quality:**
  - every code challenge's reference solution passes all server checks and its starter fails;
  - quiz answer positions are balanced.

The frontend repo runs the matching JS behaviour tests in jsdom against the same reference solutions.
