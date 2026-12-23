# Code Souls: Full Project Overview

> 🥇 **1st place, GDG Hackathon**
>
> This document explains the **whole website**: what it is, how the frontend and backend fit together, what each page does, and **what is finished, simulated, missing or incomplete**.
>
> Status as of **December 2026**.

| Part | Repository | Tech |
|------|-----------|------|
| Frontend (the website) | <https://github.com/oussamatght/Code-Souls-FRONTEND-> | Next.js 16, React 19, TypeScript, Tailwind CSS 4, shadcn/ui, Framer Motion, Three.js |
| Backend (the API) | <https://github.com/oussamatght/Code-Souls-BACKEND> | Node.js, Express 5, MongoDB Atlas (Mongoose), JWT, Jest |

---

## 1. What is Code Souls?

Code Souls is a **game for learning frontend web development** (HTML, CSS, JavaScript and how the web works). Instead of a list of tutorials, it is presented as a **pixel-art RPG adventure**:

- The digital world has been "corrupted". The player is a hero who restores it by learning to code.
- Learning is split into **4 worlds**, one per skill level:

| # | World | Theme | Level | Topic |
|---|-------|-------|-------|-------|
| 1 | 🔥 Inferno Gate | Hell | Beginner | How the Internet works |
| 2 | 🌊 Abyssal Depths | Ocean | Intermediate | HTML, CSS, responsive design |
| 3 | 🏜️ Scorched Sands | Desert | Senior | Advanced frontend |
| 4 | 🌿 Eden Protocol | Nature | Hero | Mastery |

- Each world has many **stages**: short lessons plus a coding challenge, scored with ⭐ 1–3 stars depending on speed.
- At milestones the player fights a **boss**. A boss fight is a timed coding challenge, and every requirement you complete damages the boss.
- Winning earns **gold 🪙, diamonds 💎 and IQ 🧠**. IQ replaces XP: you start at 85 and can reach 160. Gold and diamonds are spent in the **store**.
- **Multiplayer** (1v1 and 5v5 coding battles) and an **Arena** with rankings are planned.

The curriculum follows [roadmap.sh/frontend](https://roadmap.sh/frontend). The full design is in the frontend repo at `docs/code-souls-gdd.md` (Game Design Document).

---

## 2. How the pieces fit together

### Today (actual state)

```
┌──────────────────────────── Browser ─────────────────────────────┐
│  Next.js frontend (localhost:3000)                               │
│   • Users + login     → saved in localStorage (browser only)     │
│   • Worlds/bosses/lessons/store → hard-coded in lib/*.ts files   │
│   • Gold, IQ, progress → React state (lost on page reload)       │
└──────────────────────────────────────────────────────────────────┘
                     ✖ no requests between them ✖
┌──────────────────────────── Server ──────────────────────────────┐
│  Express API (localhost:5000/api)  ──────►  MongoDB Atlas        │
│   • auth: signup / login / me (JWT)         (connected, but the  │
│   • game: worlds, stages, bosses, store,     game collections    │
│           sessions (full CRUD)                are empty)         │
└──────────────────────────────────────────────────────────────────┘
```

**The frontend and backend work separately, but they are not connected yet.** This is the most important missing piece. See [section 6](#6-roadmap-what-to-do-next).

### Target (how it should work)

```
Frontend ──fetch + Bearer token──► Express API ──► MongoDB
  login/signup           → /api/auth/*
  worlds, bosses, store  → /api/game/worlds | bosses | store
  save/load progress     → /api/game/sessions
```

---

## 3. The website, page by page

The frontend status column says how real each feature is:
✅ works · 🟡 works but simulated or hard-coded · 🔴 not implemented / fake

| Page | What it does | Status |
|------|--------------|--------|
| `/` **Landing** | Logo, 3D animated scene and particles, buttons to log in or sign up | ✅ |
| `/signup`, `/login` | Create an account / log in | 🟡 Stored only in the browser (`localStorage`). Passwords are saved **in plain text**, and accounts don't exist on any other device. The backend is never called. |
| `/intro` | Story introduction with typewriter text and "matrix" binary rain | ✅ |
| `/world-selector` | Pick one of the 4 worlds; locked worlds are greyed out | 🟡 Only World 1 is unlocked, and nothing unlocks the others |
| `/world/[id]` | World map: path of stage nodes, boss nodes, ranking sidebar | 🟡 Stage stars are **random**, and the ranking list is **fake** (`mockRankings`) |
| `/level-select` | List of stages | 🟡 Static data |
| `/stage/[id]` | Main gameplay: docs panel → HTML/CSS code editor → live preview → timer (8 min) → submit → result with stars and rewards, 3 hints | 🟡 **Every stage shows the same challenge** ("Create a Navigation Bar"); the stage id is only shown in the title. Checking is a simple text search (`<nav` and `<a`/`<li` present). Hints use a browser `alert()`. |
| `/boss/[id]` | Boss intro cinematic → timed HTML/CSS battle with a requirement checklist and boss HP bar → victory/defeat sequence with loot | 🟡 Requirements are checked by keywords, and **any requirement not recognized passes or fails at random** (`Math.random() > 0.5`). Only **3 bosses** exist, all in World 1. The rewards shown on screen are calculated separately from the rewards actually given, so the numbers can differ. |
| `/learn` | Lesson catalogue with search, grouped by module | ✅ Large real content: about 2,500 lines in `lessons-data.ts`, starting with Internet basics |
| `/learn/[moduleId]` | Reads one lesson module | ✅ |
| `/docs` | Searchable documentation browser | ✅ |
| `/store` | Buy items with gold or diamonds; owned items are marked | 🟡 Purchases reduce gold in memory only. The items do nothing and everything is lost on reload. |
| `/profile` | Avatar, IQ title, gold, diamonds, HP, IQ bar, stats, achievements | 🟡 Stats ("12 stages", "28 stars", …) and achievements are **hard-coded**; only gold/IQ/HP are live |
| `/settings` | Sound, music/SFX volume, theme, difficulty, notifications | 🔴 Toggles change local state only. "Save" just goes back, nothing is stored, and there is no sound in the game at all. |
| `/multiplayer` | Choose 1v1 / 5v5 and "find match" | 🔴 Shows `alert("Matchmaking is not yet implemented in this demo!")` |
| `/arena` | Arena modes, rankings, match history | 🔴 All data (opponents, ratings, matches) is **fake**, and searching for a match is just a timer |

All game pages are protected: if you are not logged in, you are redirected to `/login`.

---

## 4. The backend (API)

Full details are in [README.md](README.md). Summary:

| Area | Endpoints | Status |
|------|-----------|--------|
| Auth | `POST /api/auth/signup`, `POST /api/auth/login`, `GET /api/auth/me` | ✅ bcrypt + JWT (7 days), tested |
| Worlds / stages / bosses / store | `GET` (public) + `POST/PUT/DELETE` (logged in) | ✅ Code works; 🔴 **database is empty**, no seed data |
| Game sessions (save progress) | `GET/POST/PUT/DELETE /api/game/sessions` | ✅ Works, each user only sees their own |
| Database | MongoDB Atlas `cluster0.xj81o06` | ✅ Connected and verified |
| Tests | Jest + in-memory MongoDB | ✅ 3/3 pass |

---

## 5. What is missing or incomplete

### 🔴 Critical (the app is a demo until these are done)

1. **The frontend is not connected to the backend.** Login, signup, game data and progress never reach the server.
2. **Nothing is saved.** Gold, diamonds, IQ, stars, completed stages and store purchases live in React state and reset on every page reload.
3. **Insecure accounts on the frontend.** Passwords are in plain text in `localStorage`. This goes away once the frontend uses the backend auth.
4. **The database has no game content.** Worlds, stages, bosses and store items exist only as hard-coded files in the frontend.
5. **Stages have no real content.** All stages use the same "navigation bar" challenge.

### 🟡 Incomplete features

6. **Code checking is very basic.** It only searches the code text for things like `<nav`, and the boss fight sometimes marks requirements as done at random. It needs real checks, for example parsing the HTML in a hidden iframe and testing elements and styles.
7. **No progression.** Finishing stages or bosses doesn't unlock the next stage or the next world (Worlds 2–4 stay locked forever).
8. **Bosses only exist for World 1** (3 bosses). Worlds 2–4 have none.
9. **Two different world datasets disagree.** `lib/game-state.ts` has 80 stages per world named *Inferno Gate…*, while `lib/game-data.ts` has 50 stages named *Inferno Core…*. Pick one.
10. **Missing images.** `game-data.ts` points to `/images/world-hell.gif`, `/images/world-ocean.gif` and others, which don't exist in `public/images/`.
11. **The profile page is mostly fake** (hard-coded stats and achievements).
12. **Settings do nothing** and are not saved. There is no sound or music in the game.
13. **HP exists but is never used** (the player never loses HP).
14. **The store has no effects.** Items can be "bought" but don't change anything in the game.
15. Hints use browser `alert()` pop-ups instead of the game UI.

### 🔴 Not implemented at all

16. **Multiplayer (1v1, 5v5)**: needs real-time servers (WebSockets / Socket.io), matchmaking and rooms.
17. **Arena rankings / leaderboard**: needs a rating system and a backend endpoint.
18. **Admin panel / roles**: right now **any logged-in user can create or delete worlds, bosses and store items** through the API.
19. Password reset, email verification, logout on the server and refresh tokens.
20. Deployment setup. The CORS settings mention `gdg-hack-frontend.vercel.app`, but there is no documented backend hosting.

### 🧹 Code-quality cleanups

- Frontend `package.json` includes many unused packages (`expo`, `react-native`, … set to `latest`), which slows installs and risks breaking builds.
- Two Next.js config files (`next.config.mjs` **and** `next.config.ts`). TypeScript errors are ignored during build (`ignoreBuildErrors: true`).
- The browser tab title is still "Create Next App".
- Image file names are auto-generated (`chatgpt-20image-20dec-…png`, `dffsdf.png`).
- Backend: no input validation, the JWT secret falls back to `'secret'`, and `connectDB()` lives inside the User model file.

---

## 6. Roadmap: what to do next

Ordered by impact:

| Step | Task | Where |
|------|------|-------|
| 1 | Replace `localStorage` auth with `/api/auth/signup`, `/login` and `/me` (see README section 7) | Frontend `lib/auth-context.tsx` |
| 2 | Add player stats to the User model (`hp`, `iq`, `gold`, `diamonds`, `level`, `inventory`, `completedStages`, `stars`) | Backend `models/User.js` |
| 3 | Write a **seed script** that loads the worlds, stages, bosses and store items into MongoDB | Backend `scripts/seed.js` |
| 4 | Load game data from the API instead of `lib/*-data.ts`, and save progress after each stage or boss | Frontend `lib/game-context.tsx` |
| 5 | Add an `admin` role and protect the create/update/delete routes | Backend middleware |
| 6 | Give each stage its own challenge, with real validation of the player's code | Frontend stage page + challenge data |
| 7 | Unlock logic: next stage after a win, next world after its final boss | Frontend + backend |
| 8 | Make the profile, store effects and settings real (save them to the user) | Both |
| 9 | Leaderboard endpoint, then multiplayer with Socket.io | Both |
| 10 | Clean up dependencies, fix missing images, deploy (Vercel for the frontend + Render/Railway for the backend) | Both |

---

## 7. Running everything locally

```bash
# Backend
git clone https://github.com/oussamatght/Code-Souls-BACKEND.git
cd Code-Souls-BACKEND
npm install
cp .env.example .env          # add DATABASE_URL and JWT_SECRET
npm run dev                   # http://localhost:5000

# Frontend (in another terminal)
git clone https://github.com/oussamatght/Code-Souls-FRONTEND-.git
cd Code-Souls-FRONTEND-
pnpm install                  # or npm install
pnpm dev                      # http://localhost:3000
```

Open <http://localhost:3000>, sign up, and play.
