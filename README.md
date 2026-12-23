# Code Souls — Backend

> 📖 **New to the project?** Read **[PROJECT_OVERVIEW.md](PROJECT_OVERVIEW.md)** first. It explains the whole website (frontend and backend), what each page does, and what is still missing or incomplete.

REST API for **Code Souls**, a gamified platform for learning frontend development (🥇 1st place, GDG Hackathon). It handles user accounts and stores the game content: worlds, stages, bosses, store items, and the players' saved game sessions.

| | |
|---|---|
| **Frontend repo** | <https://github.com/oussamatght/Code-Souls-FRONTEND-> (Next.js 16, React 19, TypeScript, Tailwind) |
| **Backend stack** | Node.js · Express 5 · MongoDB Atlas (Mongoose 9) · JWT · bcryptjs · Jest + Supertest |
| **Default port** | `5000` (set in `.env`; falls back to `3000`, which clashes with the Next.js dev server) |

> ⚠️ **Integration status:** the frontend does **not** call this API yet. Its login and signup only store users in the browser's `localStorage`, and all game content (worlds, bosses, lessons, store) is hard-coded in `frontend/lib/*.ts`. This API runs and is connected to MongoDB, but the database is still empty. See [Connecting the frontend](#7-connecting-the-frontend).

---

## Table of contents

1. [Project structure](#1-project-structure)
2. [Setup & running](#2-setup--running)
3. [Environment variables](#3-environment-variables)
4. [Data models](#4-data-models)
5. [API reference](#5-api-reference)
6. [Authentication](#6-authentication)
7. [Connecting the frontend](#7-connecting-the-frontend)
8. [Testing](#8-testing)
9. [Known issues & roadmap](#9-known-issues--roadmap)

---

## 1. Project structure

```
Code-Souls-BACKEND/
├── index.js                  ← Express app: CORS, JSON body parser, DB connection, routes
├── controllers/
│   ├── authController.js     ← signup, login, me
│   └── gameController.js     ← worlds / stages / bosses / store / sessions (CRUD)
├── middleware/
│   └── auth.js               ← Checks the "Bearer <token>" header → req.user (user id)
├── models/
│   ├── User.js               ← User model + connectDB()
│   ├── World.js
│   ├── Stage.js
│   ├── Boss.js
│   ├── StoreItem.js
│   └── GameSession.js
├── routes/
│   ├── auth.js               ← mounted at /api/auth
│   └── game.js               ← mounted at /api/game
├── tests/
│   ├── auth.test.js          ← signup → login → me flow
│   └── game.test.js          ← GET worlds / bosses
├── .env.example              ← Template for .env
└── package.json
```

**Request flow:** `index.js` → `routes/*` → (optional `middleware/auth.js`) → `controllers/*` → `models/*` → MongoDB.

`index.js` exports `app` and calls `listen()` only when you run the file directly. Tests import the app without opening a port.

---

## 2. Setup & running

```bash
git clone https://github.com/oussamatght/Code-Souls-BACKEND.git
cd Code-Souls-BACKEND
npm install
cp .env.example .env      # then fill in the real values
npm run dev               # nodemon, auto-restart
# or
npm start                 # node index.js
```

Expected output:

```
Server is running on port 5000
MongoDB connected successfully
```

Check that it works: `curl http://localhost:5000/` should return `GDG Hack Backend is running`.

> **Can't connect to MongoDB?** In MongoDB Atlas, go to **Network Access** and allow your current IP address (or `0.0.0.0/0` for development only).

| Script | Command |
|--------|---------|
| `npm run dev` | `nodemon index.js` |
| `npm start` | `node index.js` |
| `npm test` | `jest --runInBand` against an in-memory MongoDB |

---

## 3. Environment variables

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | ✅ | MongoDB Atlas connection string: `mongodb+srv://<user>:<password>@cluster0.xj81o06.mongodb.net/?appName=Cluster0` |
| `JWT_SECRET` | ✅ | Long random string used to sign tokens. If it is missing, the code falls back to `'secret'`, which is insecure. |
| `PORT` | – | HTTP port (use `5000`; the default is `3000`) |
| `NODE_ENV` | – | `development` / `production` |
| `CLIENT_URLS` | – | Comma-separated frontend origins allowed by CORS. Default: `http://localhost:3000,https://gdg-hack-frontend.vercel.app` |

To generate a secret: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

`.env` is git-ignored. **Never commit it.** The connection string has no database name, so data goes into the default database, `test`. To use a dedicated database, add a name after `/`, for example `...mongodb.net/codesouls?appName=Cluster0`.

---

## 4. Data models

| Model | Collection | Fields |
|-------|------------|--------|
| **User** | `users` | `name`, `email`, `password` (bcrypt hash) |
| **World** | `worlds` | `name`*, `description`, `order`, `thumbnail` |
| **Stage** | `stages` | `world`* → World, `name`*, `order`, `description`, `bosses` → [Boss] |
| **Boss** | `bosses` | `name`*, `hp` (100), `attack` (10), `world` → World, `stage` → Stage, `description`, `loot` [String] |
| **StoreItem** | `storeitems` | `name`*, `description`, `price` (0), `type` (`consumable` \| `equipment` \| `skins` \| `other`), `stats` (object) |
| **GameSession** | `gamesessions` | `user`* → User, `progress` (object), `score` (0), `metadata` (object) |

\* = required. Every model except User has `createdAt` / `updatedAt` timestamps.

```
World 1 ──< Stage 1 ──< Boss
  └────────────────────< Boss
User 1 ──< GameSession
StoreItem (standalone)
```

These models map to the frontend's static data: `WORLDS` / `game-data.ts` → World + Stage, `boss-data.ts` → Boss, `store-data.ts` → StoreItem, and `PlayerStats` / progress → GameSession.

---

## 5. API reference

Base URL: `http://localhost:5000/api`. 🔒 means the request must include the header `Authorization: Bearer <token>`.

### Auth: `/api/auth`

| Method | Endpoint | Body | Response |
|--------|----------|------|----------|
| `POST` | `/signup` | `{ name, email, password }` | `201 { token, user: { id, name, email } }` · `400` missing fields · `409` user exists |
| `POST` | `/login` | `{ email, password }` | `200 { token, user: { id, name, email } }` · `401` invalid credentials |
| `GET` | `/me` 🔒 | – | `200 { user }` (no password) · `401` · `404` |

### Game: `/api/game`

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/worlds` | All worlds, sorted by `order` |
| `GET` | `/worlds/:worldId/stages` | Stages of a world (bosses included) |
| `GET` | `/bosses` | All bosses (world and stage included) |
| `GET` | `/store` | All store items |
| `POST` / `PUT /:id` / `DELETE /:id` 🔒 | `/worlds` | Create, update or delete a world |
| `POST` / `PUT /:id` / `DELETE /:id` 🔒 | `/stages` | Create, update or delete a stage |
| `POST` / `PUT /:id` / `DELETE /:id` 🔒 | `/bosses` | Create, update or delete a boss |
| `POST` / `PUT /:id` / `DELETE /:id` 🔒 | `/store` | Create, update or delete a store item |
| `POST` 🔒 | `/sessions` | Save progress: `{ progress, score, metadata }` |
| `GET` 🔒 | `/sessions` | The current user's sessions, newest first |
| `PUT /:id` / `DELETE /:id` 🔒 | `/sessions` | Update or delete one of **your own** sessions |

Errors are returned as `{ "message": "..." }`. A server error returns `500 { "message": "Server error" }`.

### Examples

```bash
# Sign up
curl -X POST http://localhost:5000/api/auth/signup -H "Content-Type: application/json" \
     -d '{"name":"Ada","email":"ada@test.com","password":"secret123"}'

# Log in, then copy "token" from the response
curl -X POST http://localhost:5000/api/auth/login -H "Content-Type: application/json" \
     -d '{"email":"ada@test.com","password":"secret123"}'

# Create a world (authenticated)
curl -X POST http://localhost:5000/api/game/worlds -H "Content-Type: application/json" \
     -H "Authorization: Bearer <token>" \
     -d '{"name":"Inferno Gate","description":"How the Internet works","order":1}'
```

---

## 6. Authentication

1. **Signup / login**: the password is hashed with bcryptjs (10 salt rounds). The server returns a JWT signed with `JWT_SECRET`. Its payload is `{ id }` and it expires after **7 days**.
2. The client stores the token and sends `Authorization: Bearer <token>` on protected requests.
3. **`middleware/auth.js`** verifies the token, sets `req.user` to the user id, and loads `req.userDoc` (the user without the password).
4. **CORS**: only the origins in `CLIENT_URLS` (plus clients that send no `Origin` header, such as curl, Postman and tests) are allowed. The API uses Bearer tokens, not cookies.

There are no refresh tokens and no logout endpoint. Logging out means deleting the token on the client.

---

## 7. Connecting the frontend

In the frontend repo:

1. Create `.env.local`:
   ```
   NEXT_PUBLIC_API_URL=http://localhost:5000/api
   ```
2. In `lib/auth-context.tsx`, replace the `localStorage` user list with API calls:
   ```ts
   const API = process.env.NEXT_PUBLIC_API_URL;

   async function login(email: string, password: string) {
     const res = await fetch(`${API}/auth/login`, {
       method: "POST",
       headers: { "Content-Type": "application/json" },
       body: JSON.stringify({ email, password }),
     });
     const data = await res.json();
     if (!res.ok) return { ok: false, error: data.message };
     localStorage.setItem("token", data.token);
     setUser(data.user);
     return { ok: true };
   }
   ```
   `signup` works the same way with `/auth/signup` and `{ name, email, password }`, which already matches the frontend form. On page load, call `GET /auth/me` with the stored token to restore the session.
3. Load the game data from `/game/worlds`, `/game/bosses` and `/game/store` instead of `lib/*-data.ts`. You need to **seed the database first** (see the roadmap).
4. Save progress with `POST /game/sessions` and load it with `GET /game/sessions`.
5. In production, set `CLIENT_URLS` on the backend to the deployed frontend URL, and `NEXT_PUBLIC_API_URL` on the frontend to the deployed backend URL.

---

## 8. Testing

```bash
npm test
```

The tests use **mongodb-memory-server**, so they never touch the real database. The first run downloads a MongoDB binary.

| Suite | Covers |
|-------|--------|
| `tests/auth.test.js` | signup → login → `/me` flow |
| `tests/game.test.js` | `GET /worlds`, `GET /bosses` return arrays |

Current status: **3/3 tests pass.**

---

## 9. Known issues & roadmap

- [ ] **No admin role.** Any logged-in user can create, edit or delete worlds, stages, bosses and store items. Add a `role` field to User and an `isAdmin` middleware.
- [ ] **The database is empty.** Add a seed script (`scripts/seed.js`) that imports the frontend's worlds, bosses and store data.
- [ ] **The User model is minimal.** Add player stats (`hp`, `iq`, `gold`, `diamonds`, `level`, `avatar`) and an `inventory` so the store can work.
- [ ] Remove the `'secret'` fallback for `JWT_SECRET`, and fail at startup if it is missing.
- [ ] Validate request bodies (for example with zod or express-validator). `PUT` currently accepts any field.
- [ ] Move `connectDB()` out of `models/User.js` into `config/db.js`.
- [ ] Add tests for sessions, CRUD and authorization.

### Changelog (this revision)

- **CORS fixed.** A leading `app.use(cors())` allowed every origin. The configured list below it was also broken: the dev origin was `'/'` and the Vercel URL had a trailing slash. There is now one origin whitelist, configurable with `CLIENT_URLS`.
- **`node_modules/` removed from git.** It had been committed despite `.gitignore`; run `npm install` after cloning.
- Added `.env.example`, fixed the repo URLs in `package.json`, and rewrote this README.
