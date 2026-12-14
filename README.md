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

Signed in as the administrator, **Store admin** in the account menu (or http://localhost/admin) manages products and
categories.

## API

Protected endpoints expect `Authorization: Bearer <token>`; errors always answer `{status, message}`.

| Method | Path | Access | Description |
|---|---|---|---|
| GET | `/api/health` | public | API and database status |
| POST | `/api/auth/register` | public | Create a customer account (201 with a session, 409 if the email exists) |
| POST | `/api/auth/login` | public | Sign in (`{token, expiresAt, user}`, 401 on wrong credentials) |
| GET | `/api/auth/me` | signed in | Profile of the token's user |
| GET | `/api/categories` | public | Categories, by name |
| POST | `/api/categories` | admin | Create a category (201; 409 if the name exists, ignoring case) |
| PUT | `/api/categories/{category-id}` | admin | Rename a category (409 if another one has the name) |
| DELETE | `/api/categories/{category-id}` | admin | Delete a category without products (204; 409 if any product uses it) |
| GET | `/api/products` | public | Search active products: `name`, `category-id`, `min-price`, `max-price`, `page` (0-based), `size` (1–48, default 12), `sort` (`name,asc`, `name,desc`, `price,asc`, `price,desc`, `createdAt,desc`) |
| GET | `/api/products/{product-id}` | public | Product detail (404 if missing or removed) |
| POST | `/api/products` | admin | Create a product (201 with `Location`) |
| PUT | `/api/products/{product-id}` | admin | Update a product |
| DELETE | `/api/products/{product-id}` | admin | Remove a product from the catalog (logical delete, 204) |
| POST | `/api/orders` | customer | Place an order `{items: [{productId, quantity}]}`: charges current prices and takes the stock in one transaction (201; 400 if malformed; 409 if a product is unavailable or short of stock) |
| GET | `/api/orders/me?page&size` | customer | The customer's orders with their items, newest first (size 1–20, default 10; 400 if the paging is invalid) |
| GET | `/api/orders/{order-id}` | owner or admin | One order with its items (403 if it belongs to another customer; 404 if it does not exist) |

The JWT secret and lifetime come from `JWT_SECRET` (at least 32 characters) and `JWT_EXPIRATION_MINUTES`.

## Tests

```bash
cd backend && ./mvnw verify                          # unit + MockMvc + Testcontainers, JaCoCo ≥ 80 %
cd frontend && npm run lint && npm test && npm run build
cd frontend && npx playwright install chromium && npm run e2e   # needs the compose stack running
```

The E2E suite runs in three Playwright projects: `desktop-chromium` (read-only specs), `writes-chromium` (specs that create products and orders, after the first) and `mobile-chromium` (the smoke test and the whole journey on a Pixel 7).

- `e2e/full-flow.spec.ts` walks a new customer from registration to the order history and is always recorded: its video lands in `frontend/test-results/`.
- `e2e/accessibility.spec.ts` audits every screen with axe-core against WCAG 2.1 AA, in light and dark mode, and checks keyboard use: the skip link and a visible focus ring.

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
