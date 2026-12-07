# CRUD-users-nestjs-microservice

User management built as NestJS microservices with two Next.js frontends.
The backend follows the structure of the `huaysom` project: one folder per service,
`constants.ts` + `microservice.constants.ts` + `microservice.providers.ts`,
`user.<module>.<method>` message patterns, and gateways that call `user-service` through `ClientProxy`.

```
user-web (Next.js :3000) ──HTTP──▶ web-api (:4000) ───────┐
                                                           ├─ GET  ──TCP (:4003)──▶ user-service ──▶ MongoDB
dashboard-web (Next.js :3100) ─HTTP─▶ dashboard-api (:4100)┘  POST/PATCH/DELETE ──RabbitMQ──▶ (Mongoose)
```

| Folder | What it is | Port |
| --- | --- | --- |
| `user-service` | Microservice that owns the `users` collection (Mongoose). Serves both the user side and the admin side. | HTTP 3003 (health), TCP 4003, RMQ queue |
| `web-api` | User-side gateway: register, login, me | 4000 (`/docs` = Swagger) |
| `dashboard-api` | Admin-side gateway: login, CRUD users, menu by role | 4100 (`/docs` = Swagger) |
| `user-web` | Next.js user site: register, sign in, profile | 3000 |
| `dashboard-web` | Next.js admin dashboard: role-based sidebar, users, admins, profile | 3100 |

## Transport rule: GET → TCP, POST → RMQ

The gateways hold two clients for the same service (`TCP_USER_SERVICE`, `RMQ_USER_SERVICE`).
`user-service` binds each handler to one transport with `@MessagePattern(pattern, Transport.TCP | Transport.RMQ)`.

| Pattern | Transport | Used by |
| --- | --- | --- |
| `user.user.getById`, `user.user.getByUsername`, `user.user.find` | TCP | `GET /authentication/me`, `GET /users`, `GET /users/:id` |
| `user.user.register`, `user.auth.validateLogin` | RMQ | `POST /authentication/register`, `POST /authentication/login` |
| `user.user.create`, `user.user.update`, `user.user.delete` | RMQ | `POST /users`, `PATCH /users/:id`, `DELETE /users/:id` |

Errors cross the boundary as `{ statusCode, message }` (`RpcException`) and the gateways turn them back into HTTP errors (`utils/send-to-service.ts`).

## Roles

Roles are `user`, `admin`, `superAdmin` (same names as huaysom).

- **user-web** sign-in: any active account (`user`, `admin` or `superAdmin`).
- **dashboard** sign-in: only `admin` or `superAdmin`.
- `admin` can manage plain users only, and can only assign the `user` role.
- `superAdmin` can manage everyone and assign any role.
- Nobody can delete themselves or change their own roles or status.

The menu lives in `dashboard-api/src/modules/menu/menu.constants.ts`. `GET /menus` (and the login / `me` responses)
return only the items the user's roles allow, and `dashboard-web` builds its sidebar from that and blocks pages outside it.

| Role | Menu |
| --- | --- |
| admin | Dashboard, Member › Users, My profile |
| superAdmin | Dashboard, Member › Users, Member › Admins, My profile |

## Getting started

### Prerequisites

- Node.js 20 or newer
- MongoDB on `localhost:27017`
- RabbitMQ 4 on `localhost:5672`

No MongoDB or RabbitMQ installed? Start them with Docker from the project root:

```bash
docker compose up -d mongodb                          # MongoDB
docker compose --profile rabbitmq up -d rabbitmq      # RabbitMQ (management UI: http://localhost:15672, guest / guest)
```

All commands below run from the project root (`CRUD-users-nestjs-microservice/`).

---

### Backend (NestJS)

Three services. Start **`user-service` first**: the two API gateways send every request to it.

| Order | Service | Folder | Runs on |
| --- | --- | --- | --- |
| 1 | User microservice | `user-service` | HTTP 3003 (health), TCP 4003, RabbitMQ queue |
| 2 | User-side API | `web-api` | http://localhost:4000 · Swagger at `/docs` |
| 3 | Admin-side API | `dashboard-api` | http://localhost:4100 · Swagger at `/docs` |

**1. Install and configure** (first time only)

```bash
cd user-service  && npm install && cp .env.example .env && cd ..
cd web-api       && npm install && cp .env.example .env && cd ..
cd dashboard-api && npm install && cp .env.example .env && cd ..
```

Edit each `.env` if your MongoDB or RabbitMQ is not on the default address.
Change `JWT_SECRET` in `web-api/.env` and `dashboard-api/.env` for anything beyond local use.

**2. Start each service in its own terminal**

```bash
# terminal 1
cd user-service && npm run start:dev
```

```bash
# terminal 2
cd web-api && npm run start:dev
```

```bash
# terminal 3
cd dashboard-api && npm run start:dev
```

**3. Check it's running**

```bash
curl http://localhost:3003/health   # {"status":"ok","service":"user-service"}
curl http://localhost:4000/health   # {"status":"ok"}
curl http://localhost:4100/health   # {"status":"ok"}
```

On its first start, `user-service` creates a super admin from `SEED_ADMIN_USERNAME` / `SEED_ADMIN_PASSWORD`
in `user-service/.env` (default `superadmin` / `superadmin1234`). Change it for anything beyond local use.

**Production build**

```bash
cd <service> && npm run build && npm run start:prod
```

---

### Frontend (Next.js)

Two apps. Start the backend first: each app calls its API.

| App | Folder | Runs on | Calls |
| --- | --- | --- | --- |
| User site | `user-web` | http://localhost:3000 | `web-api` (:4000) |
| Admin dashboard | `dashboard-web` | http://localhost:3100 | `dashboard-api` (:4100) |

**1. Install and configure** (first time only)

```bash
cd user-web      && npm install && cp .env.example .env.local && cd ..
cd dashboard-web && npm install && cp .env.example .env.local && cd ..
```

`.env.local` holds `NEXT_PUBLIC_API_URL`, the address of the app's API. Change it if the API runs elsewhere.

**2. Start each app in its own terminal**

```bash
# terminal 4
cd user-web && npm run dev
```

```bash
# terminal 5
cd dashboard-web && npm run dev
```

**3. Open them**

- User site: http://localhost:3000. Create an account on the register page.
- Dashboard: http://localhost:3100. Sign in as the seeded super admin.

**Production build**

```bash
cd <app> && npm run build && npm start
```

---

### One command: a terminal tab per service (macOS)

After the install and configure steps above, this opens a new terminal window with one tab per service,
each already running in dev mode. It uses iTerm2 if installed, otherwise Terminal (a window per service).

```bash
npm run tabs                    # all 5 services
npm run tabs:backend            # user-service, web-api, dashboard-api
npm run tabs:frontend           # user-web, dashboard-web
npm run tabs -- web-api user-web   # any services by name
```

Stop a service with Ctrl+C in its tab. Add `DRY_RUN=1` in front to print the commands without opening anything.

### One command: everything in one terminal

Starts all five projects in the current terminal, with the output of each prefixed by its name:

```bash
npm install     # first time only: installs the runner (concurrently)
npm run dev
```

`npm run install:all` installs every project, and `npm run build:all` builds every project.

## Differences from huaysom

- NestJS 11, Mongoose 8, RxJS 7 (`firstValueFrom` instead of `.toPromise()`).
- RabbitMQ queues are `durable: true`: RabbitMQ 4 no longer allows the `durable: false` shared queues huaysom used.
- Passwords are hashed with `bcryptjs` (no native build step).
- Each gateway signs its own JWT with its own secret and a `scope`, so a user-site token can't be used on the dashboard.
