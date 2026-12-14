# Blossom e-commerce

Full-stack flower shop for **Blossom**: a Spring Boot 3.5 / Java 21 REST API secured with JWT, a React 19 +
TypeScript single-page app built with Material UI, and PostgreSQL 16, all packaged with Docker Compose.

![Catalog with filters](docs/screenshots/04-catalog.png)

## Contents

- [Features](#features)
- [Demo](#demo)
- [Quick start with Docker](#quick-start-with-docker)
- [Run locally without Docker](#run-locally-without-docker)
- [API](#api)
- [Architecture](#architecture)
- [Data model](#data-model)
- [Tests](#tests)

## Features

**Customers**
- Register and sign in. Forms are validated as you type, and the session ends when the token expires.
- Browse the catalog and filter it by name, category and price range, with sorting and paging. Filters live in the
  URL, so any search can be shared.
- See the newest products in the home hero, and add any product to the cart straight from the hero or the shop
  with its lime quick add button, or open it to see its picture, price and stock.
- Use a shopping cart that survives a reload: add, remove and change quantities within the stock.
- Place an order. Prices and stock are checked again on the server, and an error explains what ran out.
- Read the order history, newest first, and open each order with its lines and total.

**Administrators**
- A separate store admin with a collapsible sidebar.
- Create, edit and remove products, with pictures in the table.
- Create, rename and delete categories.

**Everywhere**
- Responsive from 320 px phones to desktop.
- Light and dark mode.
- Meets WCAG 2.1 AA, checked by an automated audit: keyboard use, a skip link, a visible focus ring and enough
  contrast.
- Loading, empty and error states, with a retry where it makes sense.

## Demo

**Video:** [`docs/demo/blossom-demo.webm`](docs/demo/blossom-demo.webm), about 35 seconds. It walks through
registration, sign in, listing and search, product detail, adding to the cart from the shop, cart, order creation, order detail, order history, dark
mode and the store admin.

| Registration / login | Listing and search | Order creation | Order history |
|---|---|---|---|
| ![Register](docs/screenshots/02-register.png) | ![Search](docs/screenshots/05-search.png) | ![Cart](docs/screenshots/07-cart.png) | ![Order history](docs/screenshots/10-order-history.png) |
| ![Sign in](docs/screenshots/03-login.png) | ![Product detail](docs/screenshots/06-product-detail.png) | ![Order placed](docs/screenshots/08-order-placed.png) | ![Order detail](docs/screenshots/09-order-detail.png) |

| Home with the newest products | Quick add from the shop | Dark mode | Store admin | Phone |
|---|---|---|---|---|
| ![Home](docs/screenshots/01-home.png) | ![Quick add](docs/screenshots/16-quick-add.png) | ![Dark mode](docs/screenshots/11-catalog-dark.png) | ![Admin products](docs/screenshots/12-admin-products.png) | ![Phone](docs/screenshots/14-mobile-catalog.png) |

The screenshots and the video are produced by a Playwright script (`frontend/demo/demo.spec.ts`), so they can be
recorded again at any time with `cd frontend && npm run docs:demo` while the stack is running. The ones committed here
were recorded on a freshly seeded database, and the script gives the purchased products their stock back.

## Quick start with Docker

Requirements: Docker with Compose v2.

```bash
cp .env.example .env          # optional: the defaults work out of the box
docker compose up -d --build
```

| Service | URL |
|---|---|
| Web app | http://localhost |
| API | http://localhost:8080/api (also through the web app at http://localhost/api) |
| Swagger UI | http://localhost:8080/swagger-ui.html |
| OpenAPI document | http://localhost:8080/api-docs |

PostgreSQL creates the schema and the seed data from `database/init/` on its first start. To start from scratch again,
run `docker compose down -v`.

### Demo accounts

| Role | Email | Password |
|---|---|---|
| Customer | `customer@blossom.net` | `Customer123!` |
| Administrator | `admin@blossom.net` | `Admin123!` |

Signed in as the administrator, open **Store admin** in the account menu (or http://localhost/admin).

## Run locally without Docker

Requirements: Java 21, Node.js 22 or newer, and a PostgreSQL 16 database.

**1. Database.** The quickest option is to start only the database container, which loads the schema and the seed:

```bash
docker compose up -d postgres
```

To use your own PostgreSQL instead, create a `blossom` database and user, then run `database/init/01_schema.sql` and
`database/init/02_seed.sql`.

**2. Backend** (http://localhost:8080):

```bash
cd backend
./mvnw spring-boot:run
```

It connects to `jdbc:postgresql://localhost:5432/blossom` as `blossom` / `blossom` by default. You can override this
with these environment variables:

| Variable | Default | Purpose |
|---|---|---|
| `DB_URL`, `DB_USERNAME`, `DB_PASSWORD` | local `blossom` database | Database connection |
| `JWT_SECRET` | a development-only key | HMAC-SHA256 key for the tokens, at least 32 characters |
| `JWT_EXPIRATION_MINUTES` | `120` | Token lifetime |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173` | Origins allowed to call the API from a browser |

**3. Frontend** (http://localhost:5173):

```bash
cd frontend
npm ci
npm run dev
```

The Vite dev server proxies `/api` to `http://localhost:8080`, just as nginx does in Docker, so the browser always
calls the API on its own origin.

## API

Interactive documentation is available in **Swagger UI** at http://localhost:8080/swagger-ui.html. Use **Authorize**
there and paste the `token` returned by `/api/auth/login`.

Protected endpoints expect `Authorization: Bearer <token>`. Every error answers with the same body,
`{"status": 409, "message": "Only 2 units of Classic Red Roses are left."}`, with a message the UI can show as it is.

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

Without a token, a protected endpoint answers 401. With a token that has the wrong role, it answers 403.

## Architecture

```mermaid
flowchart LR
    Browser["Browser<br/>React SPA"] -->|"/ (static files)"| Nginx["nginx<br/>frontend container"]
    Browser -->|"/api/*"| Nginx
    Nginx -->|"proxy /api"| API["Spring Boot API<br/>JWT filter → controllers → services → repositories"]
    API -->|JPA / Hibernate| DB[("PostgreSQL 16<br/>schema from database/init")]
```

**Backend** (`backend/`, package `net.blossom.ecommerce`), organised by layer and then by feature:

| Package | Role |
|---|---|
| `configurations/` | Security chain, JWT filter, CORS, OpenAPI, a uniform error body |
| `controllers/<feature>/` | REST endpoints: thin, documented with OpenAPI, protected with `@PreAuthorize` |
| `services/<feature>/` | Business rules and transactions. They map entities to response records |
| `repositories/<feature>/` | Spring Data JPA interfaces, Specifications, entity graphs, locks |
| `models/` | JPA entities and enums |
| `payloads/<feature>/request\|response` | Java records forming the API contract |
| `validator/<feature>/` | Fluent validators that reject a request with a 400 and the first error |

**Frontend** (`frontend/src/`):

| Folder | Role |
|---|---|
| `app/` | Store, routes (lazy loaded), theme with light and dark modes |
| `services/` | RTK Query endpoints: one `api` with cache tags, plus `auth`, `products` and `orders` |
| `store/` | Redux slices: the session (in `sessionStorage`) and the cart (in `localStorage`) |
| `components/<feature>/` | Screens and their parts: `auth`, `catalog`, `product-detail`, `cart`, `orders`, `account`, `admin`, `layout`, `ui` |
| `payloads/`, `validations/` | API types and zod form schemas |

## Data model

```mermaid
erDiagram
    USERS ||--o{ ORDERS : places
    ORDERS ||--|{ ORDER_ITEMS : contains
    PRODUCTS ||--o{ ORDER_ITEMS : "is ordered in"
    CATEGORIES ||--o{ PRODUCTS : groups
```

- **A user has many orders**, and **an order has many products** through `ORDER_ITEMS`. Each line keeps the quantity
  and a copy of the unit price at the time of purchase, so later price changes do not alter past orders.
- **Inheritance**, two examples:
  - `AuditableEntity` is a `@MappedSuperclass` that gives every entity its id and its creation and update times.
  - `User` is abstract, with `@Inheritance(SINGLE_TABLE)`; `Customer` (phone, shipping address) and `Administrator`
    extend it, and the `role` column is both the discriminator and the security role.
- The SQL scripts in `database/init/` own the schema: constraints, indexes and the seed. Hibernate only validates its
  mapping against them.

## Tests

```bash
cd backend && ./mvnw verify                                     # unit + MockMvc + Testcontainers, JaCoCo ≥ 80 %
cd frontend && npm run lint && npm test && npm run build        # oxlint, Vitest + Testing Library, production build
cd frontend && npx playwright install chromium && npm run e2e   # Playwright, needs the compose stack running
```

| Suite | Tests | Notes |
|---|---|---|
| Backend: unit and integration | 131 | 100 % line coverage. The build fails below 80 %. Integration tests go through MockMvc and the security chain, against PostgreSQL 16 in Testcontainers |
| Frontend: unit | 100 | Vitest and React Testing Library, with MSW standing in for the API |
| End to end | 51 | Playwright against the real Docker stack |

The JaCoCo report is in `backend/target/site/jacoco/index.html`, and the Playwright report in
`frontend/playwright-report/`.

The E2E suite runs in three Playwright projects:
- `desktop-chromium`: the specs that only read data.
- `writes-chromium`: the specs that create products and orders. It runs after the first project, so the catalog
  counts stay stable.
- `mobile-chromium`: the smoke test and the whole customer journey on a Pixel 7.

Notable specs:
- `e2e/full-flow.spec.ts` walks a new customer from registration to the order history and is always recorded on
  video.
- `e2e/accessibility.spec.ts` audits every screen with axe-core against WCAG 2.1 AA, in light and dark mode, and
  checks the skip link and the focus ring.
- The specs that buy create their own products and customers, so they never change the seed data.
