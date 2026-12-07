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

- **user-web** sign-in: only accounts with the `user` role.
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

## Run it

Needs Node.js 20+, MongoDB on `localhost:27017` and RabbitMQ 4 on `localhost:5672`.
No MongoDB? `npm run infra:up` starts one in Docker (`docker-compose.yml` also has an optional RabbitMQ).

```bash
npm install            # root: installs concurrently
npm run install:all    # installs every service and app
```

Copy each `.env.example` to `.env` (backend) or `.env.local` (frontends), then:

```bash
npm run dev            # starts all 5 projects together
```

On first start `user-service` creates a super admin from `SEED_ADMIN_USERNAME` / `SEED_ADMIN_PASSWORD`
(default `superadmin` / `superadmin1234`; change it outside local development).

- User site: http://localhost:3000
- Dashboard: http://localhost:3100
- Swagger: http://localhost:4000/docs and http://localhost:4100/docs

## Differences from huaysom

- NestJS 11, Mongoose 8, RxJS 7 (`firstValueFrom` instead of `.toPromise()`).
- RabbitMQ queues are `durable: true`: RabbitMQ 4 no longer allows the `durable: false` shared queues huaysom used.
- Passwords are hashed with `bcryptjs` (no native build step).
- Each gateway signs its own JWT with its own secret and a `scope`, so a user-site token can't be used on the dashboard.
