# 👥 CRUD Users · NestJS Microservices

User management with **NestJS microservices**, **MongoDB**, **RabbitMQ** and two **Next.js** frontends:
a user site and an admin dashboard.

```
user-web      (:3000) ──▶ web-api       (:4000) ──┐   GET   → TCP (:4003)
                                                  ├──▶ user-service ──▶ MongoDB
dashboard-web (:3100) ──▶ dashboard-api (:4100) ──┘   write → RabbitMQ
```

| Folder | What it does | URL |
| --- | --- | --- |
| 🌐 `user-web` | User site: register, sign in, profile | http://localhost:3000 |
| 📊 `dashboard-web` | Admin dashboard: users, admins, charts | http://localhost:3100 |
| 🔌 `web-api` | API for the user site | http://localhost:4000/docs |
| 🔌 `dashboard-api` | API for the dashboard | http://localhost:4100/docs |
| 🗄️ `user-service` | Owns the `users` collection | http://localhost:3003/health |

---

## 📸 Screenshots

| | ☀️ Light | 🌙 Dark |
| --- | --- | --- |
| **Login** | ![User login, light](docs/screenshots/user-login-light.png) | ![User login, dark](docs/screenshots/user-login-dark.png) |
| **Profile** | ![User profile, light](docs/screenshots/user-profile-light.png) | ![User profile, dark](docs/screenshots/user-profile-dark.png) |
| **Dashboard** | ![Admin dashboard, light](docs/screenshots/dashboard-light.png) | ![Admin dashboard, dark](docs/screenshots/dashboard-dark.png) |

---

## 🚀 Quick start

📋 **You need:** Node.js 20+, pnpm (`corepack enable`), Docker (or your own MongoDB and RabbitMQ).

```bash
# 1. Start MongoDB and RabbitMQ
docker compose up -d mongodb
docker compose --profile rabbitmq up -d rabbitmq

# 2. Install everything (pnpm workspace, one lockfile at the root)
pnpm install

# 3. Create the env files (first time only)
for d in user-service web-api dashboard-api; do cp $d/.env.example $d/.env; done
for d in user-web dashboard-web; do cp $d/.env.example $d/.env.local; done

# 4. Run all five apps
pnpm dev
```

Then open:

- 🌐 **User site:** http://localhost:3000. Create an account on the register page.
- 📊 **Dashboard:** http://localhost:3100. Sign in as `superadmin` / `superadmin1234`.

> ⚠️ The super admin is created on the first start of `user-service`, from `SEED_ADMIN_*` in `user-service/.env`.
> Change it and the `JWT_SECRET` values for anything beyond local use.

---

## 🛠️ Commands

Run these from the project root.

| Command | What it does |
| --- | --- |
| `pnpm install` | Install dependencies for every app |
| `pnpm dev` | Run all five apps in this terminal |
| `pnpm tabs` | Open one terminal tab per app (macOS) |
| `pnpm tabs:backend` | Tabs for the three NestJS apps only |
| `pnpm tabs:frontend` | Tabs for the two Next.js apps only |
| `pnpm build:all` | Build every app |
| `pnpm --filter web-api start:dev` | Run one NestJS app |
| `pnpm --filter user-web dev` | Run one Next.js app |
| `pnpm --filter user-web add <pkg>` | Add a package to one app |

**Start order** when running apps one by one: `user-service` first, then the APIs, then the frontends.

**Health checks:**

```bash
curl localhost:3003/health
curl localhost:4000/health
curl localhost:4100/health
```

---

## ⚙️ Configuration

| File | Key settings |
| --- | --- |
| `user-service/.env` | `MONGODB_URI`, `DB_NAME`, `TCP_PORT`, `RMQ`, `SEED_ADMIN_*` |
| `web-api/.env` | `PORT`, `JWT_SECRET`, `CORS_ORIGINS`, `RMQ`, `USER_SERVICE_TCP_*` |
| `dashboard-api/.env` | Same as `web-api` |
| `user-web/.env.local` | `NEXT_PUBLIC_API_URL` (default `http://localhost:4000`) |
| `dashboard-web/.env.local` | `NEXT_PUBLIC_API_URL` (default `http://localhost:4100`) |

The RabbitMQ management UI is at http://localhost:15672 (`guest` / `guest`).

---

## 🔐 Roles

| Role | Can sign in to | Can manage |
| --- | --- | --- |
| 👤 `user` | User site | Own profile |
| 🛡️ `admin` | User site, dashboard | Plain users. Can only assign the `user` role |
| 👑 `superAdmin` | User site, dashboard | Everyone, any role |

Nobody can delete themselves, or change their own roles or status.

The dashboard sidebar comes from `GET /menus`, which returns only the items the user's roles allow.
The menu is defined in `dashboard-api/src/modules/menu/menu.constants.ts`.

---

## 🔀 How the services talk

Reads go over **TCP**, and writes go over **RabbitMQ**. Each API gateway holds one client of each kind.

| Message pattern | Transport | Triggered by |
| --- | --- | --- |
| `user.user.getById` · `getByUsername` · `find` | TCP | `GET /authentication/me`, `GET /users`, `GET /users/:id` |
| `user.user.register` · `user.auth.validateLogin` | RabbitMQ | `POST /authentication/register`, `POST /authentication/login` |
| `user.user.create` · `update` · `delete` | RabbitMQ | `POST`/`PATCH`/`DELETE /users`, `PATCH /authentication/me` |

Errors travel back as `{ statusCode, message }`, and the gateways turn them into HTTP errors
(`utils/send-to-service.ts`).

---

## 📝 Tech notes

- NestJS 11, Mongoose 8, Next.js 16, React 19, Tailwind 4.
- pnpm workspace: one `pnpm-lock.yaml` at the root; each app gets its own linked `node_modules`.
- Each gateway signs its own JWT with its own secret, so a user-site token is rejected by the dashboard.
- Passwords are hashed with `bcryptjs`.
- RabbitMQ queues are `durable: true`, which RabbitMQ 4 requires.
- Both frontends have light and dark themes.
