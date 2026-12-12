# blossom-ecomerce

Full-stack e-commerce for **Blossom**: a Spring Boot 3 / Java 21 REST API, a React 19 + TypeScript SPA and PostgreSQL 16.

> Work in progress. See [`docs/PLAN.md`](docs/PLAN.md) for the phased plan.

## Quick start (Docker)

```bash
cp .env.example .env          # optional, defaults work out of the box
docker compose up -d --build
```

| Service | URL |
|---|---|
| Web app | http://localhost |
| API | http://localhost:8080/api |
| Swagger UI | http://localhost:8080/swagger-ui.html |

### Demo accounts

| Role | Email | Password |
|---|---|---|
| Customer | `customer@blossom.net` | `Customer123!` |
| Administrator | `admin@blossom.net` | `Admin123!` |

## API

Protected endpoints expect `Authorization: Bearer <token>`; errors always answer `{status, message}`.

| Method | Path | Access | Description |
|---|---|---|---|
| GET | `/api/health` | public | API and database status |
| POST | `/api/auth/register` | public | Create a customer account (201 with a session, 409 if the email exists) |
| POST | `/api/auth/login` | public | Sign in (`{token, expiresAt, user}`, 401 on wrong credentials) |
| GET | `/api/auth/me` | signed in | Profile of the token's user |

The JWT secret and lifetime come from `JWT_SECRET` (at least 32 characters) and `JWT_EXPIRATION_MINUTES`.

## Tests

```bash
cd backend && ./mvnw verify                          # unit + MockMvc + Testcontainers, JaCoCo ≥ 80 %
cd frontend && npm run lint && npm test && npm run build
cd frontend && npx playwright install chromium && npm run e2e   # needs the compose stack running
```

## Credits

Hero and navbar illustrations come from the Figma Community files
[Flowers and Leaves Illustrations](https://www.figma.com/community/file/BgSS59KOBYJnkQeCJ9OhL5) and
[Five kinds of picture leaf material](https://www.figma.com/community/file/0rVyGkcRwAdLP8120jiiS2). Only one instance
of each illustration is kept in `frontend/src/assets/illustrations/`; the fern and the vine were recoloured to the
brand palette.

## Structure

| Folder | Content |
|---|---|
| `backend/` | Spring Boot API |
| `frontend/` | React SPA and Playwright E2E specs (`e2e/`) |
| `database/` | Schema and seed scripts, ER diagram |
| `docs/` | Plan, brand guide |
