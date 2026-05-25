# CipherCampus: secure academic collaboration

**Live demo:** set `PUBLIC_DEMO_URL` in your deployment and replace the placeholder below after you ship.

- **Demo:** `https://your-demo.example.com` (placeholder: see [docs/DEPLOY.md](docs/DEPLOY.md))
- **API docs (Swagger UI):** `{API_ORIGIN}/api/docs` when the backend is running
- **Health / readiness:** `GET /api/health` (liveness), `GET /api/ready` (MySQL + optional Redis)

CipherCampus is a full-stack **secure academic collaboration** app: registration, password + email OTP, encrypted profile fields, an integrity-checked feed, messaging, a document vault, and admin RBAC. It started as coursework (CSE447) and is structured so you can **demo it like a product** and **defend the design** in interviews without over-claiming security.

---

## Recent UI & feature enhancements

These changes were added on top of the core platform:

| Area | What changed |
|------|----------------|
| **Animated background** | Pastel sky, soft layered mountains, campus illustration, drifting clouds, birds, butterflies, balloons, rainbow, twinkles, dandelion seeds, paper planes, kite, and mini book: all `pointer-events: none`, respects `prefers-reduced-motion` |
| **Auth pages** | Compact light frosted login/register and OTP step over the campus scene (`auth-pages.css`, `app--auth` layout) |
| **Logged-in theme** | Light frosted cream dashboard, feed, vault, and AI panel (`app-theme.css`, `aesthetic-theme.css`) aligned with auth pages |
| **Typography** | **Fredoka** for headings/buttons, **Nunito** for body text and inputs (Google Fonts in `frontend/public/index.html`) |
| **Sticker icons** | Custom SVG stickers via `StickerIcon.jsx` replace emoji in nav and major UI surfaces |
| **Friends** | Facebook-style friend requests: send, accept, decline, unfriend; **Find people** discovery (`/friends`) |
| **Feed visibility** | Each post is **Everyone** (public) or **Friends only**; feed filters what non-friends can see |
| **AI Academic Helpline** | Floating chat (`AIHelpline.jsx`); lists your vault files by name when asked; built-in help when OpenAI is off |
| **Sessions** | JWT and server session last **1 hour** (sidebar timer) |
| **Document vault UX** | Dedicated create-folder card; upload fix for multipart; clearer All / Unfiled / Shared filters |

**Key frontend paths**

```text
frontend/src/components/AnimatedBackground.jsx
frontend/src/components/background/CampusDecor.jsx
frontend/src/components/Friends.js
frontend/src/components/Feed.js
frontend/src/styles/friends-page.css
frontend/src/styles/auth-pages.css
frontend/src/styles/app-theme.css
frontend/src/components/AIHelpline.jsx
frontend/src/components/StickerIcon.jsx
frontend/public/assets/campus-scene.png   ← main background illustration (required)
```

**Key backend paths (friends, feed visibility, AI)**

```text
backend/migrations/20260525140000_friendships_and_post_visibility.js
backend/routes/friendRoutes.js
backend/controllers/friendController.js
backend/services/friendService.js
backend/controllers/postController.js          ← visibility on create/list/update
backend/routes/ai.js
backend/services/aiService.js
backend/services/aiHelplineFallback.js
backend/services/documentContext.js
backend/controllers/aiController.js
```

---

## Problem and constraints

- **Problem:** academic teams need a place to share updates and files where a leaked database does not trivially expose plaintext, and where tampering with stored content is detectable.
- **Constraints:** browser clients stay thin; the API owns crypto and policy; MySQL holds ciphertext and hashes; sessions use **1-hour** JWTs plus server-side revocation metadata in `sessions`.
- **Role:** end-to-end ownership of auth, crypto envelope choices, data model, API, React UI, Docker/CI, and deployment documentation.

## What we built (product surface)

| Area | Behavior |
|------|----------|
| **Auth** | Argon2id passwords, JWT + `sessions` table (hashed token, **~1 hour** expiry), optional IP/UA binding |
| **2FA** | Email OTP; Redis-backed challenge store when `REDIS_URL` is set; dev mode logs OTP to console if SMTP unset |
| **Profile** | Encrypted fields; **profile photo** (encrypted at rest, served to signed-in users) |
| **Friends** | Send/accept/decline requests; list friends; unfriend; discover users; `friend_request` notifications |
| **Academic feed** | AES-256-GCM posts + HMAC; **tags**; **visibility** `public` or `friends`; filter by tag; author avatars |
| **Messages** | ECC-encrypted DMs; **people search**; **conversation filter**; multi-line composer (Enter send / Shift+Enter newline) |
| **Document vault** | Encrypted uploads; **share** with a peer; **PDF/image preview**; **folders**; **search**; All / Unfiled / Shared views |
| **Notifications** | Bell for **messages**, **document shares**, and **friend requests**; unread count; mark read / mark all read |
| **AI helpline** | Platform and study help; **lists vault files by name** without OpenAI; cloud model when `OPENAI_API_KEY` is set |
| **Admin** | User management, stats, key rotation overview |
| **Ops** | Structured logging (pino), Helmet + rate limits on auth/AI, graceful shutdown, `/api/ready` for orchestrators |
| **Quality** | Jest (health, auth middleware, DB integration when CI MySQL is present), Playwright smoke on the SPA |
| **Data** | Knex migrations; **utf8mb4**; `document_shares`, `document_folders`, `notifications`, `friend_requests`, `posts.visibility` |

## Architecture and threat model

See **[ARCHITECTURE.md](ARCHITECTURE.md)** for trust boundaries, what is encrypted vs hashed, and **honest limitations** (including how educational RSA/ECC modules relate to production-grade boundaries).

Security operations checklist: **[docs/SECURITY.md](docs/SECURITY.md)**  
Deployment (HTTPS, env, platforms, Docker): **[docs/DEPLOY.md](docs/DEPLOY.md)**  
Render starter blueprint: **[render.yaml](render.yaml)**

## Tech stack

- **Frontend:** React (CRA), React Router, Axios, Framer Motion  
- **Backend:** Node.js, Express, MySQL2, optional Redis, BullMQ mail worker (optional)  
- **Crypto:** Argon2id, `jsonwebtoken`, AES-GCM envelopes for bulk data; project RSA/ECC modules documented as **educational** where applicable (see ARCHITECTURE)

## Repository layout

```text
backend/          API, crypto, migrations, worker.js (optional mail queue)
frontend/         React SPA; e2e/ Playwright smoke
database/         schema.sql (bootstrap); prefer knex migrate for schema deltas
docs/             DEPLOY, SECURITY, openapi.yaml, screenshots/
```

---

## Local setup on your laptop (Windows: full step-by-step)

Follow **every step in order**. Do not skip steps unless marked optional.

### Step 0: What you need installed first

1. **Node.js LTS** (includes npm)  
   - Download: https://nodejs.org/ (choose **LTS**)  
   - Run the installer (keep default options).  
   - Open **PowerShell** and verify:

   ```powershell
   node -v
   npm -v
   ```

   You should see version numbers (for example `v20.x.x` and `10.x.x`). If either command fails, restart PowerShell or reinstall Node.js.

2. **MySQL Server**  
   - Download: https://dev.mysql.com/downloads/installer/ (MySQL Installer for Windows)  
   - Install **MySQL Server** and **MySQL Workbench** (optional but helpful).  
   - During setup, set a **root password** and **write it down**.  
   - Ensure the MySQL service is running:
     - Press `Win + R`, type `services.msc`, press Enter  
     - Find **MySQL80** (or similar) → Status should be **Running**  
     - If stopped, right-click → **Start**

3. **A code editor** (optional but recommended): VS Code or Cursor.

4. **Git** (optional): only if you clone from GitHub instead of using a ZIP folder.

---

### Step 1: Open the project folder

1. Place the project at a simple path, for example: `E:\CipherCampus-main`
2. Open **PowerShell**.
3. Go to the project root:

   ```powershell
   cd E:\CipherCampus-main
   ```

   Replace the path if your folder is elsewhere.

---

### Step 2: Add the campus background image (required for auth UI)

The login/register background expects this file:

```text
frontend/public/assets/campus-scene.png
```

If it is missing, the background will show a broken image. Copy your campus illustration into that exact path and name.

---

### Step 3: Create the backend environment file

1. In File Explorer, open `E:\CipherCampus-main\backend\`
2. Copy the template: `copy .env.example .env` (or duplicate `.env.example` and rename to `.env`).
3. Edit `.env` (replace placeholders, especially `DB_PASSWORD` and `JWT_SECRET`):

```env
NODE_ENV=development
PORT=5001
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=YOUR_MYSQL_ROOT_PASSWORD
DB_NAME=ciphercampus
FRONTEND_ORIGIN=http://localhost:3000
JWT_SECRET=dev_only_change_this_to_a_long_random_string_at_least_32_chars

# Optional: AI Academic Helpline (leave empty for built-in help; lists vault by filename)
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini
AI_RATE_LIMIT_MAX=10
AI_REQUEST_TIMEOUT_MS=25000

# Optional: email OTP (leave unset for local dev without real email)
# EMAIL_HOST=smtp.gmail.com
# EMAIL_PORT=587
# EMAIL_USER=your@gmail.com
# EMAIL_PASS=your_app_password

# Optional: Redis for OTP queue / sessions
# REDIS_URL=redis://127.0.0.1:6379
```

**Important notes**

- Use **PORT=5001** if port **5000** is already used by another app on your PC.
- `DB_PASSWORD` must match your MySQL root password exactly (empty string only if MySQL root truly has no password).
- Never commit `.env` to Git (it is already in `.gitignore`).

---

### Step 4: Create the frontend environment file

1. Open `E:\CipherCampus-main\frontend\`
2. Copy the template: `copy .env.example .env`, then ensure:

```env
REACT_APP_API_URL=http://localhost:5001/api
```

3. If you changed `PORT` in `backend/.env`, update this URL to match (same port number).

4. **After any change to `frontend/.env`, you must restart the frontend** (`Ctrl+C`, then `npm start` again).

---

### Step 5: Install backend dependencies

In PowerShell (project root):

```powershell
cd E:\CipherCampus-main\backend
npm install
```

Wait until it finishes with no errors. This creates `backend/node_modules/`.

---

### Step 6: Create the database schema

Still in `backend/`:

```powershell
node init_db.js
```

**Expected success message:** `Database schema applied successfully.`

**If you see `Access denied for user 'root'@'localhost'`**

- Your `DB_PASSWORD` in `backend/.env` is wrong, or  
- MySQL root has no password but you set one in `.env` (or the opposite).

Fix `DB_PASSWORD`, save `.env`, and run `node init_db.js` again.

---

### Step 7: Run database migrations

Still in `backend/`:

```powershell
npm run migrate
```

This applies Knex migrations (folders, notifications, tags, **friend requests**, **post visibility**, etc.).  
Your `backend/.env` already sets `NODE_ENV=development`, so you **do not need** a separate `$env:NODE_ENV=...` command.

If a migration fails on `friend_requests` foreign keys, ensure `users.id` is signed `INT` (the project migration matches legacy schema). Re-run `npm run migrate` after fixing `.env` / MySQL access.

**If you ever need to set it manually**

- **PowerShell:**

  ```powershell
  $env:NODE_ENV = "development"
  npm run migrate
  ```

  Use straight double quotes `"`, not curly/smart quotes.

- **Command Prompt (cmd.exe):**

  ```cmd
  set NODE_ENV=development
  npm run migrate
  ```

**Expected:** migration output ending without errors.

---

### Step 8: Start the backend API

Still in `backend/`:

```powershell
npm run dev
```

**Expected output (similar to):**

```text
Server running on port 5001
```

Leave this PowerShell window **open**. The API must keep running.

**Quick check:** open a browser tab:

```text
http://localhost:5001/api/health
```

You should see a JSON health response.

**First start:** if `backend/config/system_rsa_*.json` are missing, the server generates a keypair. Use a **fresh database** after generation, or keep the same key files across restarts so existing ciphertext stays valid. **Never commit** `system_rsa_private.json`.

---

### Step 9: Install frontend dependencies

Open a **second** PowerShell window:

```powershell
cd E:\CipherCampus-main\frontend
npm install
```

Wait until it completes.

---

### Step 10: Start the frontend website

In the same frontend PowerShell window:

```powershell
npm start
```

**Expected:**

- Browser opens automatically at **http://localhost:3000**
- If it does not open, go there manually.

Leave this window **open** as well.

---

### Step 11: Use the website

1. Open **http://localhost:3000**
2. You should see the **login** page with the animated campus background.
3. Click **Register** to create an account.
4. Complete registration (OTP email only works if you configured SMTP in Step 3; otherwise check backend logs or docs for dev OTP behavior).
5. After login, explore **Feed**, **Friends**, **Messages**, **Documents**, **Profile**, and the **AI helpline** button (bottom corner when signed in).
6. **Friends:** use **Find people** to send a request; the other user accepts under **Requests**.
7. **Feed:** when posting, choose **Everyone** or **Friends only**; friends-only posts are hidden from users who are not your friends.

---

### Step 12: Optional: enable cloud AI (OpenAI)

1. Get an OpenAI API key from https://platform.openai.com/
2. Add to `backend/.env`:

   ```env
   OPENAI_API_KEY=sk-your-key-here
   OPENAI_MODEL=gpt-4o-mini
   AI_REQUEST_TIMEOUT_MS=25000
   ```

3. Stop the backend (`Ctrl+C` in the backend terminal) and run `npm run dev` again.

**Without a key (or if quota is exceeded):** the helpline still works in **built-in help** mode:

- Answers common questions (upload, share, encryption, feed, login).
- **Lists your vault files by name** when you ask (e.g. "What files do I have in my vault?").
- **Summarizes recent uploads** from filenames only (file contents stay encrypted).

Full document text is never sent to AI; only metadata and filename hints are used.

---

### Step 13: Optional: Docker instead of local MySQL

If you have **Docker Desktop** installed:

```powershell
cd E:\CipherCampus-main
docker compose up --build
```

See [docs/DEPLOY.md](docs/DEPLOY.md) for Docker-specific env and ports.

---

## Daily development workflow (after first setup)

Every time you work on the project, you need **two terminals**:

**Terminal 1: backend**

```powershell
cd E:\CipherCampus-main\backend
npm run dev
```

**Terminal 2: frontend**

```powershell
cd E:\CipherCampus-main\frontend
npm start
```

Then open **http://localhost:3000**.

---

## Environment variables reference

### Backend (`backend/.env`)

| Variable | Required | Description |
|----------|----------|-------------|
| `PORT` | No | API port (default `5000`; use `5001` if 5000 is busy) |
| `DB_HOST` | Yes | MySQL host (usually `127.0.0.1`) |
| `DB_PORT` | No | MySQL port (default `3306`) |
| `DB_USER` | Yes | MySQL user (usually `root`) |
| `DB_PASSWORD` | Yes | MySQL password |
| `DB_NAME` | Yes | Database name (`ciphercampus`) |
| `JWT_SECRET` | Yes | Long random string for JWT signing |
| `FRONTEND_ORIGIN` | Yes | `http://localhost:3000` for local dev |
| `OPENAI_API_KEY` | No | Cloud AI replies; omit for built-in help only |
| `OPENAI_MODEL` | No | Default `gpt-4o-mini` |
| `AI_RATE_LIMIT_MAX` | No | Max AI requests per window per user |
| `AI_REQUEST_TIMEOUT_MS` | No | OpenAI request timeout (default `25000`) |
| `REDIS_URL` | No | Redis for OTP queue when set |
| Email vars | No | SMTP for registration OTP emails |

### Frontend (`frontend/.env`)

| Variable | Required | Description |
|----------|----------|-------------|
| `REACT_APP_API_URL` | Yes | Backend API base URL, e.g. `http://localhost:5001/api` |

---

## Troubleshooting

| Problem | What to do |
|---------|------------|
| `Access denied for user 'root'@'localhost'` | Fix `DB_PASSWORD` in `backend/.env`; confirm MySQL is running |
| `Port 5000` / `5001` already in use (`EADDRINUSE`) | Stop the old Node process or change `PORT` in `backend/.env` and match `REACT_APP_API_URL` |
| Frontend cannot reach API | Ensure backend is running; check `REACT_APP_API_URL` port; restart frontend after `.env` changes |
| Blank or broken background on login | Add `frontend/public/assets/campus-scene.png` |
| AI says "go to Documents" instead of listing files | Restart backend after pull; ask again or use **Clr** in the chat; built-in mode needs you to be logged in with uploads |
| AI cloud replies fail (quota / billing) | Built-in help still works; fix billing on OpenAI or leave key empty |
| Friends-only posts not visible | Confirm friendship is **accepted**; author always sees own posts |
| Friend migration FK error | Run `npm run migrate` with correct MySQL password; migration uses signed `INT` for `users.id` |
| Document upload fails | Ensure backend is running; frontend must not set `Content-Type` on multipart (fixed in `api.js`) |
| OTP email not received | Configure SMTP in `.env` or read OTP from backend console in development |
| `npm install` errors | Run PowerShell as normal user; delete `node_modules` and run `npm install` again |
| MySQL service not running | Start **MySQL80** in `services.msc` |

---

## Scripts worth knowing

| Location | Command | Purpose |
|----------|---------|---------|
| backend | `npm test` | Jest (integration tests run in CI with MySQL) |
| backend | `npm run migrate` | Apply Knex migrations |
| backend | `npm run worker` | Process OTP email jobs when `USE_MAIL_QUEUE=true` |
| frontend | `npm run build` | Production build |
| frontend | `npm run test:e2e` | Playwright smoke (requires `npm run build` first locally) |

---

## API highlights (newer routes)

| Method | Path | Purpose |
|--------|------|---------|
| POST | `/api/ai/chat` | AI helpline `{ message, context: { page }, history }` → `{ reply, source }` |
| GET | `/api/friends` | List accepted friends |
| GET | `/api/friends/discover` | Users you can add (not already friends) |
| GET | `/api/friends/requests/incoming` | Pending requests to you |
| GET | `/api/friends/requests/outgoing` | Requests you sent |
| POST | `/api/friends/request` | Send request `{ "userId": 2 }` |
| POST | `/api/friends/requests/:id/accept` | Accept incoming request |
| POST | `/api/friends/requests/:id/decline` | Decline incoming request |
| DELETE | `/api/friends/:userId` | Unfriend |
| POST | `/api/posts` | Create post `{ content, tags?, visibility?: "public" \| "friends" }` |
| PUT | `/api/posts/:id` | Update post (same fields; owner only) |
| GET | `/api/posts` | Feed filtered by visibility and friendship |
| GET | `/api/notifications` | List in-app notifications |
| PATCH | `/api/notifications/:id/read` | Mark one read |
| POST | `/api/notifications/read-all` | Mark all read |
| POST | `/api/auth/avatar` | Upload profile photo (multipart `avatar`) |
| GET | `/api/auth/avatar/:userId` | Fetch avatar (authenticated) |
| DELETE | `/api/auth/avatar` | Remove profile photo |
| GET | `/api/documents/folders` | List your vault folders |
| POST | `/api/documents/folders` | Create folder `{ "name": "CSE 447" }` |
| DELETE | `/api/documents/folders/:folderId` | Delete folder (files → Unfiled) |
| PATCH | `/api/documents/:id/folder` | Move file `{ "folderId": id \| null }` |
| GET | `/api/documents?folder=&q=` | List/filter vault |
| POST | `/api/documents/:id/share` | Share document with a user |

**AI `source` values (examples):** `openai`, `local_fallback`, `vault_list`, `document_summary`, `not_configured`.

Full contract: [docs/openapi.yaml](docs/openapi.yaml). Many errors use **RFC 7807** `application/problem+json` with an **`error` field** mirroring `detail` for older clients.

---

## Limitations (say this plainly)

- This is a **portfolio-grade** system, not a compliance-certified product. A compromised host or malicious insider with API access defeats most app-layer goals.
- Custom RSA/ECC code demonstrates coursework goals; **production secrecy for bulk data** is centered on **standard primitives** (AES-GCM, Argon2, JWT) as described in ARCHITECTURE.
- Email OTP depends on SMTP configuration; use app passwords and never commit secrets.
- **Friends-only posts** hide content from non-friends on the feed API; they are not a separate encrypted channel per audience.
- **AI helpline** does not read decrypted file bodies. Vault answers use **filenames and metadata** only. Cloud answers need a valid `OPENAI_API_KEY` and billing; otherwise built-in help applies.

---

## Team / credits

CipherCampus: CSE447 lab project. Update with your names and course IDs.

## License

Use your course or team license as appropriate.
