# Team Task Manager

A production-oriented full-stack application for teams to manage projects and tasks with **JWT authentication**, **MongoDB** persistence, and **role-based access** (Admin / Member).

## Features

- **Authentication**: Sign up (defaults to Member), login, JWT sessions, bcrypt password hashing
- **Projects**: Admins create, update, and delete projects; members see projects they belong to
- **Team members**: Admins assign users to projects via the project form (backed by `GET /api/users`)
- **Tasks**: Create, assign, update status (Todo / In Progress / Done), due dates, delete
- **Dashboard**: Totals, completed, pending, overdue counts; highlighted overdue list with links to projects
- **Kanban-style board**: Three columns with quick status moves; searchable/filterable task list
- **UX**: Tailwind UI, react-hot-toast notifications, loading spinners, protected routes, role-based UI

## Tech Stack

| Layer    | Technology                                      |
|----------|--------------------------------------------------|
| Frontend | React 18, Vite, Tailwind CSS, Axios, React Router |
| Backend  | Node.js 18+, Express.js                         |
| Database | MongoDB with Mongoose                           |
| Auth     | JWT, bcryptjs                                   |

## Repository Layout

```
Team_task_manager/
├── client/          # React SPA (Vite)
├── server/          # Express API
└── README.md
```

## Prerequisites

- **Node.js** 18 or newer  
- **MongoDB** (local instance or [MongoDB Atlas](https://www.mongodb.com/atlas))

## Local Setup

### 1. MongoDB

Start MongoDB locally (example):

```bash
# If installed as a service, it may already run on mongodb://localhost:27017
```

Or create a free cluster on Atlas and copy the connection string.

### 2. Backend

```bash
cd server
cp .env.example .env
# Edit .env — set MONGODB_URI and JWT_SECRET (long random string)
npm install
npm run dev
```

API listens on `http://localhost:5000` by default. Health check: `GET http://localhost:5000/api/health`.

### 3. First Admin User

Signups are **Member** only. To create an **Admin** (optional):

```bash
cd server
# In .env add ADMIN_EMAIL and ADMIN_PASSWORD (optional overrides)
npm run seed:admin
```

Defaults if unset: `admin@example.com` / `admin123` — **change these in production.**

### 4. Frontend

```bash
cd client
cp .env.example .env.development
# Leave VITE_API_URL empty for local dev (Vite proxies /api → localhost:5000)
npm install
npm run dev
```

Open `http://localhost:5173`.

## Environment Variables

### Server (`server/.env`)

| Variable        | Description                                        |
|-----------------|----------------------------------------------------|
| `PORT`          | HTTP port (default `5000`)                        |
| `MONGODB_URI`   | MongoDB connection string (or use Railway’s `MONGO_URL`; server accepts either) |
| `JWT_SECRET`    | Secret for signing JWTs — **required in production** |
| `JWT_EXPIRES_IN`| Token lifetime (default `7d`)                     |
| `NODE_ENV`      | `development` or `production`                       |
| `CLIENT_URL`    | Frontend origin for CORS (e.g. `http://localhost:5173`) |
| `SERVE_CLIENT`  | Set to `true` only if the API should serve `client/dist` (optional single-service deploy) |
| `ADMIN_EMAIL`   | Optional; used by `npm run seed:admin`              |
| `ADMIN_PASSWORD`| Optional; used by `npm run seed:admin`              |

### Client (`client/.env.production` or hosting UI)

| Variable         | Description |
|------------------|-------------|
| `VITE_API_URL`   | **Production only**: full origin of the API **without** a trailing slash, e.g. `https://your-api.up.railway.app`. For local dev, leave empty so requests use the Vite proxy path `/api`. |

## API Overview

Base path: `/api`

- **Auth**: `POST /auth/signup`, `POST /auth/login`
- **Projects**: `GET/POST /projects`, `GET/PUT/DELETE /projects/:id` (mutations Admin-only)
- **Tasks**: `GET /tasks?projectId=`, `POST /tasks`, `PUT/DELETE /tasks/:id`
- **Dashboard**: `GET /dashboard/stats`, `GET /dashboard/overdue-tasks`
- **Users** (Admin): `GET /users` — for picking project members

All authenticated routes expect: `Authorization: Bearer <token>`.

## Production Scripts

- **Server**: `npm start` in `server/` runs `node src/index.js`
- **Client**: `npm run build` in `client/` outputs static files to `client/dist`

## Deployment on Railway

The repo includes a **root `Dockerfile`** and **`railway.toml`** for a **single service** that builds the React app, runs Express, and serves the SPA and `/api` on the **same origin** (the client uses relative `/api` URLs).

### One-service deploy (recommended — Dockerfile)

1. **Create a Railway project** — [railway.app](https://railway.app) → **New project** → **Deploy from GitHub** and select this repo (or deploy from the CLI with `railway up` from the repo root).

2. **Add MongoDB** — **New** → **Database** → **MongoDB**, or use [MongoDB Atlas](https://www.mongodb.com/atlas). Copy the connection string into your app service as **`MONGODB_URI`**. If you use Railway’s MongoDB service, you can reference its **`MONGO_URL`** variable or rely on the server’s built-in fallback (`MONGODB_URI` **or** `MONGO_URL`).

3. **App service variables** (for the service that builds this repo):

   | Variable | Value |
   |----------|--------|
   | `JWT_SECRET` | Long random string (required) |
   | `MONGODB_URI` | Mongo connection string (unless `MONGO_URL` is already set from the DB service) |
   | `NODE_ENV` | `production` |
   | `SERVE_CLIENT` | `true` |

   Do **not** set `PORT` — Railway injects it. Optionally set **`CLIENT_URL`** to your public URL (e.g. `https://your-app.up.railway.app`) for CORS.

4. **Networking** — **Settings** → **Generate domain** and open it. You should see the UI; API calls go to the same host under `/api`.

5. **Admin user** — Signup creates **Member** only. To seed an admin, use the service **Shell** with working directory on the deployed app (see `server` layout in the image) and run `node src/scripts/seedAdmin.js` after setting `MONGODB_URI` / `MONGO_URL` and optional `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

**Health check:** `GET /api/health` (see `railway.toml`). Keep the **repository root** as the deploy root so Railway finds the `Dockerfile`.

### Option A — Two services (API + static frontend)

1. **MongoDB** as above.  
2. **API** — root directory **`server`**, install `npm install`, start `npm start`, set `MONGODB_URI` (or `MONGO_URL`), `JWT_SECRET`, `NODE_ENV=production`, `CLIENT_URL` = static site URL.  
3. **Frontend** — root **`client`**, build `npm install && npm run build`, publish **`dist`**, set **`VITE_API_URL`** at **build time** to the public API origin (no trailing slash). Redeploy the client if the API URL changes.

### Option B — Single Node without Docker

Build the client (`cd client && npm ci && npm run build`), deploy `server` with `client/dist` next to it per `server/src/index.js`, and set `NODE_ENV=production`, `SERVE_CLIENT=true`, `MONGODB_URI`, `JWT_SECRET`.

Ensure `JWT_SECRET` is long and random; never commit real secrets.

## Screenshots (placeholders)

Add your own screenshots under `docs/screenshots/` and link them here:

![Dashboard](docs/screenshots/dashboard.png)

![Projects](docs/screenshots/projects.png)

![Kanban](docs/screenshots/kanban.png)

## License

MIT (or your organization’s default).
