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

## Tests

```bash
cd backend && ./mvnw verify                          # unit + MockMvc + Testcontainers, JaCoCo ≥ 80 %
cd frontend && npm run lint && npm test && npm run build
cd frontend && npx playwright install chromium && npm run e2e   # needs the compose stack running
```

## Structure

| Folder | Content |
|---|---|
| `backend/` | Spring Boot API |
| `frontend/` | React SPA and Playwright E2E specs (`e2e/`) |
| `database/` | Schema and seed scripts, ER diagram |
| `docs/` | Plan, brand guide |
