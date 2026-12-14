# Blossom E-commerce: Project Plan

> **Status (2026-12-14): delivered.** Every phase below is merged into `main`. Some library versions moved on
> during the work (Material UI 9, React Router 8, jjwt 0.13); the [README](../README.md) lists what was built, the
> design decisions and the challenges.

## Context
This plan covers the Blossom full-stack assessment: an e-commerce application to manage products, users and orders. The evaluation weights are:

- Backend: 40 %
- Frontend: 40 %
- Documentation and theory: 20 %
- Extra points for the optional extras

| Topic | Decision |
|---|---|
| Backend | Java 21, Spring Boot 3.5, Spring Data JPA (Hibernate), PostgreSQL 16 |
| Frontend | React 19, TypeScript, Vite, MUI v7 (modernised Material Design), Redux Toolkit + RTK Query |
| Security | Stateless JWT (jjwt 0.12) |
| Testing | JUnit 5, Mockito, MockMvc, Testcontainers, JaCoCo (≥ 80 %), Vitest, React Testing Library, MSW, Playwright (E2E) |
| Extras | Docker Compose, Swagger / OpenAPI, frontend unit tests, responsive design |
| Language | Code, comments, commits and docs in English |

**Phases are vertical slices.** After the skeletons are in place, each phase delivers one feature end to end. That means the database script, the API, the UI and an E2E test, all together.

## Repository layout
```
backend/    Spring Boot API
frontend/   React SPA (+ e2e/ Playwright specs)
database/   PostgreSQL schema and seed scripts (source of truth, Hibernate only validates)
docs/       plan, theory answers, brand guide, screenshots
```

## Conventions

### Backend
- **Packages are layer-first, then one sub-package per feature**, rooted at `net.blossom.ecommerce`:
  - Layers: `configurations`, `controllers/<feature>`, `services/<feature>`, `repositories/<feature>`, `models/<feature>`, `payloads/<feature>/request|response`, `validator/<feature>`, `utils`.
- **Controllers**
  - Return `ResponseEntity<T>` directly, with no wrapper.
  - Path variables use kebab-case (`/{product-id}`) and all parameters are `final`.
  - Swagger `@Tag` goes on the class and `@Operation` on each method. Authorisation uses `@PreAuthorize`.
- **Services**
  - Concrete `@Service` classes, with no single-implementation interfaces.
  - Reads use `@Transactional(readOnly = true)` and writes use `@Transactional`.
  - Validation runs first.
- **DTOs** are Java records annotated with `@Schema`. Mapping is manual, through static `of(entity)` factories.
- **Entities**
  - Lombok `@SuperBuilder @NoArgsConstructor @Getter @Setter`, never `@Data`.
  - Lazy `@ManyToOne`, and enums with `@Enumerated(STRING)`.
  - All of them extend an auditable `@MappedSuperclass`.
- **Errors**
  - Services throw `ResponseStatusException` with messages from `messages.properties`.
  - Every error body has the same shape: `{status, message}`.
- **Validation** uses fluent validators (`AbstractMessageValidator.validateOrThrow`).
- **Repositories** are Spring Data, using `JpaSpecificationExecutor` for dynamic search, `@EntityGraph` against N+1 and pessimistic locks for stock.

### Frontend
- **Folders:** `app/`, `components/<feature>/`, `components/ui/`, `services/` (RTK Query endpoints), `store/` (slices), `payloads/`, `validations/` (zod), `utils/`.
- **Naming:** kebab-case file names, the `@/` import alias and strict TypeScript.
- **Local state** follows the `State / Action / reducer / defaultState` pattern with `React.useReducer`.
- **Forms** use react-hook-form and zod.

### Comments
Javadoc / JSDoc goes on public classes and on every important method or function. It always ends with this footer:
```
 * @author Daniel La Rotta
 * @version YYYY-MM-DD
 * @since 1.0.0
```

### Git
- **Branches:** `feature/<kebab-case>` and `fix/<kebab-case>`, merged into `main` with merge commits.
- **Commits** are small and follow Conventional Commits, with one logical step per commit.

## Domain
- **Inheritance**
  - `AuditableEntity` (`@MappedSuperclass`).
  - An abstract `User` (`SINGLE_TABLE`, with a `role` discriminator) and its subclasses `Customer` and `Administrator`.
- **Relationships**
  - A `User` (customer) has many `Order`s.
  - An `Order` has many `Product`s through `OrderItem`, which stores the quantity and a snapshot of the unit price.
- `Product` belongs to a `Category` and is soft-deleted (`active = false`).

### Endpoints (`/api`)
| Method | Path | Access | Phase |
|---|---|---|---|
| GET | `/health` | public | 1 |
| POST | `/auth/register`, `/auth/login` | public | 2 |
| GET | `/auth/me` | authenticated | 2 |
| GET | `/categories` | public | 3 |
| GET | `/products?name&category-id&min-price&max-price&page&size&sort` | public | 3 |
| GET | `/products/{product-id}` | public | 3 |
| POST / PUT / DELETE | `/products[/{product-id}]` | ADMIN | 3 |
| POST | `/orders` | CUSTOMER | 4 |
| GET | `/orders/me` | CUSTOMER | 5 |
| GET | `/orders/{order-id}` | owner / ADMIN | 5 |

## Definition of done (phases 2–5)
1. The SQL script and seed for the feature are in `database/init`.
2. Backend unit tests and MockMvc integration tests (Testcontainers) are green, and `./mvnw verify` passes the JaCoCo 80 % gate.
3. The UI handles validation and the loading, error and empty states. Vitest + RTL tests are green, and lint and build pass.
4. The feature's Playwright spec passes against `docker compose up`.
5. Swagger documents the new endpoints.
6. The branch is merged into `main`.

## Phases
| # | Phase | Branches | Scope |
|---|---|---|---|
| 0 | Repository bootstrap | `feature/project-setup` | Folders, gitignore, brand guide, this plan |
| 1 | End-to-end skeletons | `feature/database-skeleton`, `feature/backend-skeleton`, `feature/frontend-skeleton`, `feature/e2e-setup` | Schema + seed, Spring Boot base (config, errors, OpenAPI, entities, health, JaCoCo), React base (theme, store, layout, health page), Dockerfiles, compose, Playwright smoke test |
| 2 | Authentication | `feature/auth` | JWT security, register, login and me, login and register screens, private routes, `auth.spec.ts` |
| 3 | Product catalog | `feature/products` | Specifications search, admin CRUD, catalog with filters, product detail, `catalog.spec.ts` |
| 4 | Cart and checkout | `feature/cart-checkout` | Order creation with stock locking, cart drawer and page, `cart-checkout.spec.ts` |
| 5 | Order history | `feature/order-history` | `/orders/me` and order detail, orders page, `full-flow.spec.ts` (records the demo video) |
| 6 | Hardening and extras | `feature/hardening` | Coverage gaps, responsive pass, a11y, optional admin UI |
| 7 | Documentation | `feature/docs` | README, `docs/THEORY.md`, screenshots and demo |

## Design system: modernised Material Design
The design system is built on MUI v7, with theme tokens taken from `docs/brand/BRAND.md`.

- **Palette**
  - Primary violet `#5C4DBF`.
  - Secondary lime `#96BF05`, with navy text `#001D3D`.
  - Success `#347801` and error `#C62828`.
  - Text `#002958` and headings `#000951`.
  - Lilac-tinted background `#F7F6FD`.
- **Typography:** Outfit, the free alternative to Greycliff CF.
- **Shapes:** large radii (16 / 24), pill buttons and a soft violet-tinted elevation.
- **Glass app bar:** a blurred, translucent background.
- **Brand gradient:** `linear-gradient(157deg, #070721, #342B56)` for the hero, auth screens and footer.
- **Motion and states:** micro-interactions, skeleton loaders, and alerts with retry.

## Verification
- `cd backend && ./mvnw verify`
- `cd frontend && npm run lint && npm run test && npm run build`
- `docker compose up -d --build && cd frontend && npx playwright test`
