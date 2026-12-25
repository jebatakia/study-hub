# Study Hub – Smart Study Room & Seat Finder

CSE 3292 (Software Development III) MVP. Students find study spaces, see live seat availability, book a seat for a time slot, check in / out and review spaces. Providers manage spaces and seats; an Admin manages users, spaces and reviews.

**Stack:** React 18 + Vite + Tailwind CSS · Node.js 20 + Express · MySQL 8 (plain SQL with `mysql2`) · Socket.IO · JWT + bcrypt · node-cron

```
study-hub/
├── docs/API.md            # every endpoint, access rule and FR it covers
├── server/                # REST API + Socket.IO
│   ├── server.js
│   ├── database/          # schema.sql, seed.sql, init.js
│   └── src/               # routes → controllers → services → models
└── client/                # React app (14 pages)
    └── src/               # api, context, hooks, components, pages, utils
```

## 1. Requirements

- Node.js 20 or later
- MySQL 8 (or MariaDB 10.6+) running locally

## 2. Database

Either use the MySQL command line:

```bash
mysql -u root -p < server/database/schema.sql
mysql -u root -p study_hub < server/database/seed.sql
```

or, after step 3's `.env` is filled in, one command from `server/`:

```bash
npm run db:init
```

The seed creates 5 study spaces, 128 seats and sample bookings and reviews (dated relative to today). **Every demo account's password is `password123`:**

| Role | Email |
|---|---|
| Admin | admin@studyhub.com |
| Provider | nusrat@library.bd, karim@lib.com |
| Student | rafi@example.com, mim@example.com, tanvir@example.com, sakib@example.com |
| Student (deactivated) | xyz123@mail.com |

## 3. Backend (http://localhost:5000)

```bash
cd server
cp .env.example .env      # set DB_PASSWORD and a long random JWT_SECRET
npm install
npm run dev               # nodemon server.js  (or: npm start)
```

Check it: http://localhost:5000/api/health

## 4. Frontend (http://localhost:5173)

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

`npm run build` creates the production bundle in `client/dist`.

## 5. Environment variables

`server/.env`

| Name | Example | Notes |
|---|---|---|
| PORT | 5000 | |
| DB_HOST / DB_PORT / DB_USER / DB_PASSWORD / DB_NAME | localhost / 3306 / root / … / study_hub | |
| JWT_SECRET | long random string | never commit it |
| JWT_EXPIRES_IN | 24h | NFR-06 |
| CLIENT_URL | http://localhost:5173 | CORS + Socket.IO origin |
| APP_TZ | Asia/Dhaka | booking dates/times are local time in this zone |

`client/.env`: `VITE_API_URL=http://localhost:5000/api`, `VITE_SOCKET_URL=http://localhost:5000`

## 6. Pages

| Route | Page | Who |
|---|---|---|
| `/` | Home / Search | Everyone |
| `/spaces/:id` | Space details, live seat map, booking, reviews | Everyone (booking: Student) |
| `/login`, `/register` | Login, Register | Guest |
| `/bookings/:id/confirmation` | Booking confirmation | Student |
| `/student/dashboard` | Upcoming bookings (Cancel / Check in / Check out) + History tab | Student |
| `/student/history` | Booking history with filters | Student |
| `/profile` | Edit name, change password | Logged in |
| `/provider/dashboard` | Today's and upcoming bookings, live occupancy | Provider |
| `/provider/spaces` | My spaces | Provider |
| `/provider/spaces/new`, `/provider/spaces/:id/edit` | Add / edit space | Provider |
| `/provider/spaces/:id/seats` | Seat editor | Provider |
| `/admin` | Stats, users, spaces, reviews | Admin |
| `*` | 404 | Everyone |

## 7. Key business rules (from the SRS)

- **No double booking (NFR-04):** booking runs in a transaction that locks the seat row (`SELECT … FOR UPDATE`) and checks `new_start < existing_end AND new_end > existing_start` against active bookings. A clash returns 409 "Seat no longer available".
- A student cannot hold two overlapping bookings (FR-BK-04).
- Slot must be inside opening hours, not in the past, 30 min – 4 h, at most 7 days ahead (FR-BK-02, 05).
- Check-in window: 10 min before to 15 min after start. No check-in after 15 min → No-show; checked-in bookings complete automatically at their end time (node-cron job, every minute).
- Reviews: only students with a completed booking at that space; one review per student per space.
- Seat map colours: green Available, yellow Reserved, red Occupied, grey Unavailable, each with a text label (NFR-11).
- Passwords hashed with bcrypt cost 10; every protected route checks role and ownership (FR-UM-05, NFR-07).

## 8. Acceptance tests (SRS 8.3) – quick script

1. Register a new student, log in, log out.
2. Log in as a provider → **Add space** with 10 seats → it appears on Home.
3. Open the same space in two browsers as two students. Book a seat in one; it turns Reserved in the other within 3 s.
4. The second student tries the same seat/slot → "Seat no longer available".
5. Try a slot outside opening hours or in the past → rejected.
6. Cancel the booking → seat turns Available.
7. Book a slot starting in a few minutes → **Check in**, then **Check out** → it moves to History as Completed.
8. Provider dashboard shows the booking.
9. The student leaves a 1–5 star review; the average updates.
10. As a student open `/admin` or call `GET /api/admin/users` → redirected / 403.

## 9. Notes for the team

- Open decisions from the page list were resolved as: separate Booking Confirmation page, History both as a dashboard tab and its own page, separate Add/Edit Space page, Profile page built.
- Deleting a seat with upcoming bookings asks for confirmation; on confirm those bookings are removed with the seat (FK cascade).
- Live updates: clients join the room `space:<id>` and refresh availability on `seat:updated`.

## 10. Step-by-step run guide (Windows, from scratch)

Follow these steps in order. You need **three things running at the same time**: MySQL, the backend and the frontend.

### Step 1 – Install the tools (one time)

1. **Node.js 20+** – https://nodejs.org (LTS). Check in a terminal: `node -v`
2. **MySQL 8** – the easiest way on Windows is **Laragon** (https://laragon.org) or XAMPP. Check: `mysql --version`
   - If `mysql` is "not recognized", add MySQL's `bin` folder to PATH (Laragon: right-click tray icon → *Tools → Path → Add Laragon to Path*), or skip the CLI and use `npm run db:init` in Step 4.

### Step 2 – Start MySQL

- **Laragon:** open Laragon → click **Start All**.
- **XAMPP:** open the XAMPP Control Panel → **Start** next to MySQL.

Keep it running the whole time. Laragon's/XAMPP's default user is `root` with an **empty** password.

### Step 3 – Create the `.env` files

Open a terminal in the `study-hub` folder.

PowerShell:

```powershell
Copy-Item server\.env.example server\.env
Copy-Item client\.env.example client\.env
```

Git Bash / macOS / Linux:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Now open **`server/.env`** and edit two lines:

```
DB_PASSWORD=             # leave empty for Laragon/XAMPP default root, otherwise your MySQL password
JWT_SECRET=any_long_random_text_at_least_32_characters
```

`client/.env` usually needs no change. (The `.env` in the project root is **not** used – the backend reads `server/.env`.)

### Step 4 – Install packages and create the database

```bash
cd server
npm install
npm run db:init
```

You should see `Ran schema.sql`, `Ran seed.sql` and `Database "study_hub" is ready`.

> ⚠️ `npm run db:init` **drops and recreates all tables**. Run it again only when you want to reset to the demo data (all your new bookings/users will be deleted).

If it fails with `Access denied for user 'root'` → `DB_PASSWORD` in `server/.env` is wrong. With `ECONNREFUSED` → MySQL is not started (Step 2).

### Step 5 – Start the backend (Terminal 1)

```bash
cd server
npm run dev
```

Leave this terminal open. Open http://localhost:5000/api/health in the browser – it should return a JSON "ok" response.

### Step 6 – Start the frontend (Terminal 2)

Open a **second** terminal in the `study-hub` folder:

```bash
cd client
npm install
npm run dev
```

Open **http://localhost:5173** and log in with a demo account, e.g. `rafi@example.com` / `password123` (all accounts are listed in section 2).

### Daily use (after the first setup)

1. Start MySQL (Laragon → Start All)
2. Terminal 1: `cd server` → `npm run dev`
3. Terminal 2: `cd client` → `npm run dev`
4. Open http://localhost:5173

Stop a server with **Ctrl + C** in its terminal.

### Common problems

| Problem | Fix |
|---|---|
| `'npm' is not recognized` | Install Node.js, then close and reopen the terminal / VS Code |
| `ECONNREFUSED 127.0.0.1:3306` | MySQL is not running – start it in Laragon/XAMPP |
| `Access denied for user 'root'@'localhost'` | Fix `DB_PASSWORD` in `server/.env`, then restart the backend |
| `Unknown database 'study_hub'` | Run `npm run db:init` inside `server/` |
| `EADDRINUSE :5000` (or `:5173`) | That port is already used – close the old terminal, or change `PORT` in `server/.env` (then also update `client/.env` and restart both) |
| Page loads but login / data fails ("Network Error") | Backend is not running, or `VITE_API_URL` in `client/.env` is wrong. After editing `client/.env`, restart `npm run dev` |
| CORS error in the browser console | `CLIENT_URL` in `server/.env` must exactly match the frontend address (`http://localhost:5173`) |
| Seat map does not update live | Check `VITE_SOCKET_URL=http://localhost:5000` in `client/.env` and that the backend is running |
| Demo bookings look old / empty | Seed dates are relative to the day you ran it – run `npm run db:init` again to refresh |
| `mysql ... < schema.sql` fails in PowerShell | PowerShell does not support `<`; use `npm run db:init`, or run the command in Git Bash / CMD |

## 11. Deploy online (Vercel + Railway)

The frontend goes on **Vercel**. The backend and MySQL go on **Railway**: Socket.IO and the every-minute booking job need a server that is always running, which Vercel Functions are not.

### Step 1 – MySQL (Railway)

1. On https://railway.com create a project → **+ New** → **Database** → **MySQL**. Keep the service name `MySQL`.
2. In the MySQL service open **Settings → Networking** and add **Public Access**. This is needed only for Step 2.

### Step 2 – Create the tables

Copy the host, port and password from `MYSQL_PUBLIC_URL` in the MySQL service's **Variables** tab (`mysql://root:PASSWORD@HOST:PORT/railway`). Then, in PowerShell:

```powershell
cd server
$env:DB_HOST="HOST"; $env:DB_PORT="PORT"; $env:DB_USER="root"; $env:DB_PASSWORD="PASSWORD"; $env:DB_NAME="railway"
npm run db:init
```

> ⚠️ This **drops and recreates all tables** in the database it connects to. Without the `$env:` line it uses `server/.env`, i.e. your local database. Run it once, close that terminal, then remove Public Access.

### Step 3 – Backend (Railway)

1. In the same project: **+ New** → **GitHub Repo** → this repo. Set **Settings → Root Directory** to `/server`.
2. Add these **Variables**:

| Name | Value |
|---|---|
| DB_HOST | `${{MySQL.MYSQLHOST}}` |
| DB_PORT | `${{MySQL.MYSQLPORT}}` |
| DB_USER | `${{MySQL.MYSQLUSER}}` |
| DB_PASSWORD | `${{MySQL.MYSQLPASSWORD}}` |
| DB_NAME | `${{MySQL.MYSQLDATABASE}}` |
| DB_ALLOW_PUBLIC_KEY_RETRIEVAL | `true` (private network only) |
| JWT_SECRET | output of `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| CLIENT_URL | `https://<your-vercel-domain>` (exact address, **no `/` at the end**) |
| APP_TZ | `Asia/Dhaka` |

   Do not set `PORT`; Railway provides it.

3. **Settings → Networking** → generate a public domain. `https://<railway-domain>/api/health` must return `"status":"ok"`, and `/api/spaces` must list the spaces.

### Step 4 – Frontend (Vercel)

1. **Settings → Build and Deployment → Root Directory** = `client`.
2. **Settings → Environment Variables**:
   - `VITE_API_URL` = `https://<railway-domain>/api`
   - `VITE_SOCKET_URL` = `https://<railway-domain>`
3. **Redeploy.** Vite puts these values into the bundle at build time, so changing them has no effect until the next deployment.
4. If visitors are asked to log in to Vercel, turn off **Settings → Deployment Protection → Vercel Authentication**.

`client/vercel.json` sends every route to `index.html`, so refreshing `/login` or `/spaces/1` does not give a 404.

### Step 5 – Change the demo passwords

The demo accounts and `password123` are public in this repo. Log in as `admin@studyhub.com` and change the password on the Profile page before sharing the link; do the same for the provider accounts.

### If it does not work

| Problem | Fix |
|---|---|
| "Cannot reach the server" | `VITE_API_URL` is missing or wrong, or you did not redeploy after setting it. A CORS error in the console means `CLIENT_URL` does not match the site address |
| "Something went wrong on the server" | Check the Railway logs. `ECONNREFUSED` / `ENOTFOUND` = wrong `DB_*`; `Table ... doesn't exist` = Step 2 was not run; `secretOrPrivateKey must have a value` = no `JWT_SECRET` |
| 404 on the home page | Root Directory on Vercel is not `client` |
