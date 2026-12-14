# Theoretical questions

Answers to the four questions of the case, grounded in how this project is built. File paths are relative to the
repository root.

---

## 1. How would you implement the Repository pattern in this project?

The Repository pattern puts a collection-like interface between the domain and the database: services ask for
"the orders of this customer" or "the products under 50 dollars in Bouquets", and never see SQL, connections or the
`EntityManager`. In this project the pattern is implemented with **Spring Data JPA**, in three layers.

### One repository per aggregate, declared as an interface

```
repositories/
  product/  ProductRepository, CategoryRepository, ProductSpecifications
  order/    OrderRepository
  user/     UserRepository, CustomerRepository
```

Each repository is an interface extending `JpaRepository<Entity, Long>`; Spring generates the implementation at
start-up. Order lines have no repository of their own: `OrderItem` belongs to the `Order` aggregate and is saved
through its cascade (`Order.addItem` keeps both sides of the relation in sync). This keeps the transactional boundary
where the business rule lives: an order and its lines are written together, or not at all.

### Queries are expressed at the level of the domain

The repositories use four tools, from the simplest to the most flexible:

| Need | Tool | Example |
|---|---|---|
| Simple lookups | Derived query methods | `CategoryRepository.existsByNameIgnoreCase(name)`, `ProductRepository.existsByCategoryId(id)` |
| Loading a graph without N+1 queries | `@EntityGraph` | `OrderRepository.findWithItemsById(id)` loads the order, its items, their products and categories in one query |
| Concurrency control | `@Query` + `@Lock(PESSIMISTIC_WRITE)` | `ProductRepository.findAllForUpdate(ids)` locks the products of an order, **sorted by id** so two orders never wait for each other in opposite order (no deadlocks) |
| Dynamic search | `JpaSpecificationExecutor` + Specifications | `ProductSpecifications.nameContains`, `categoryEquals`, `priceAtLeast`, `priceAtMost`, `isActive`, combined with `Specification.allOf(...)` only for the filters the client sent |

The Specifications are the Repository pattern's answer to "search by name, category and price range": each criterion is
a small, named, reusable predicate, and the service composes them. No string concatenation of JPQL, and no combinatorial
explosion of `findByNameAndCategoryAndPriceBetween...` methods.

A non-obvious case: the order history pages a collection. Fetch-joining `items` while paging makes Hibernate page
**in memory**, so `OrderService.findMine` uses two repository calls: `findByCustomerId(customerId, pageable)` pages
the orders in the database, then `findWithItemsByIdIn(ids)` loads the items of just that page.

### Services own the rules; repositories own the persistence

- Services (`services/<feature>/`) depend on repository interfaces, are `@Transactional` (read-only for queries), and
  map entities to response records (`OrderResponse.of(order)`). Entities never leave the service layer, and
  `spring.jpa.open-in-view` is off, so lazy loading cannot leak into the web layer.
- Repositories contain no business logic: whether a product can be sold (active, in stock) is decided in
  `OrderService`, under the lock the repository provides.

### Why this design is testable

- **Unit tests** mock the repositories: `OrderServiceTest` checks totals, stock rules and the owner check without a
  database.
- **Integration tests** run the real repositories against PostgreSQL 16 in Testcontainers, through MockMvc and the
  security chain (`OrderControllerIntegrationTest`, `ProductControllerIntegrationTest`). The schema comes from the same
  SQL scripts as production (`database/init`), and Hibernate only validates the mapping (`ddl-auto: validate`).

What I would **not** do is write a generic `BaseDao<T>` on top of the `EntityManager`: Spring Data already provides
the generic part, and a hand-written layer would only add code to maintain.

---

## 2. Differences between JPA and Hibernate, and when to use each

**JPA** (Jakarta Persistence, `jakarta.persistence.*`) is a **specification**: a standard set of interfaces and
annotations (`@Entity`, `@OneToMany`, `@Inheritance`, `EntityManager`, JPQL, the Criteria API, entity graphs, locking
modes). It contains no implementation; on its own it cannot talk to a database.

**Hibernate** (Hibernate ORM) is an **implementation** of JPA (the default provider in Spring Boot), and also a
larger ORM with features outside the standard.

| | JPA | Hibernate |
|---|---|---|
| Nature | Specification (API + rules) | Library that implements JPA, plus its own API |
| Portability | Code works with any provider (Hibernate, EclipseLink…) | Hibernate-specific features tie you to it |
| Query language | JPQL, Criteria API | HQL (a superset of JPQL), Hibernate Criteria extensions |
| Extras | — | `@BatchSize`, `@Formula`, `@Filter`, `@NaturalId`, `@DynamicUpdate`, second-level cache, `StatelessSession` for batch work, multi-tenancy, custom types, schema validation/generation |
| Configuration | `jakarta.persistence.*` properties | `hibernate.*` properties (`hibernate.jdbc.time_zone`, `hibernate.ddl-auto`, fetch sizes…) |

In practice they are not alternatives you pick between: you **program against JPA and run on Hibernate**, and
Spring Data JPA sits on top of both.

### When to use each

- **Use the JPA API by default.** Entities, relations, inheritance, queries and locks in this project use only
  `jakarta.persistence` annotations: `@MappedSuperclass` for `AuditableEntity`,
  `@Inheritance(strategy = SINGLE_TABLE)` + `@DiscriminatorColumn` for `User` → `Customer` / `Administrator`,
  `@Lock(PESSIMISTIC_WRITE)` for stock. The code is standard, portable and familiar to any Java developer.
- **Reach for Hibernate-specific features when the standard falls short**, and keep them isolated:
  - configuration such as `hibernate.jdbc.time_zone: UTC` (all instants stored in UTC) and `ddl-auto: validate`
    (Hibernate checks the mapping against the SQL scripts at start-up, which owns the schema);
  - performance tools: `@BatchSize` or `default_batch_fetch_size` as an alternative to the two-query paging above,
    the second-level cache for read-mostly data such as categories, `StatelessSession` for imports;
  - understanding its behaviour, which the spec leaves open: for example the in-memory pagination warning
    (`HHH90003004`) that led to the two-query design of the order history.
- **Use neither** when the work is not object-shaped: large reports, bulk updates or heavy SQL are better served by
  `JdbcTemplate`, jOOQ or a native query, side by side with JPA in the same transaction.

---

## 3. What advantages does React offer compared to other frontend frameworks?

Compared with Angular, Vue and Svelte, React's main strengths are:

1. **A small, stable core with one idea: UI as a function of state.** Components are plain functions; data flows one
   way, from state to props to markup. There is no template language to learn: JSX is TypeScript, so the compiler
   type-checks the markup too. For example, a missing prop on `<OrderLines order={…} />` fails the build.
2. **Composition over configuration.** Behaviour is shared with hooks (`useSignOut`, `useAdminNotify`,
   `useGetMyOrdersQuery`) rather than inheritance, services or directives. Layouts nest through the router
   (`AppLayout`, `AdminLayout` with `<Outlet>`).
3. **The largest ecosystem, with mature options for each concern.** This project uses Material UI for the design
   system, Redux Toolkit + RTK Query for state and server cache, React Router for code-split routes, react-hook-form +
   zod for forms, and Testing Library + MSW + Playwright for tests. Most problems already have a well-maintained,
   well-documented library.
4. **Concurrent rendering and modern primitives.** React 19 brings transitions, Suspense for code splitting and data,
   Actions and the `use` hook, and the React Compiler removes most manual memoisation.
5. **Testing culture.** React Testing Library pushes tests that use the UI as a person does (roles, labels), which
   also improves accessibility: the same accessible names drive the unit tests, the E2E tests and screen readers.
6. **Reach and hiring.** The same knowledge applies to React Native (mobile), Next.js / Remix (server rendering), and
   it is the most widely used frontend library, which makes teams easier to staff.

The trade-offs are just as real:
- React is a library, not a framework, so the team must choose and keep consistent its router, state, forms and data
  fetching.
- Angular ships all of that out of the box, with stronger conventions for large teams.
- Vue and Svelte need less boilerplate and produce smaller bundles.

For a product team that values flexibility, a huge ecosystem and strong typing, React is a good default; this project's
conventions (feature folders, RTK Query services, zod schemas) supply the structure React does not impose.

---

## 4. How would you organise your time over 2 days to deliver this assignment?

### Principles

- **Vertical slices.** After a short skeleton, each block delivers one feature end to end: SQL, API, UI and an E2E
  test. At any moment the application works and could be shown, so if time runs out, what is missing is a feature,
  never "the frontend".
- **Risk first.** The riskiest parts go early: the data model with inheritance, JWT security, and stock consistency
  when ordering. The UI polish goes late.
- **Done means tested.** A slice is closed when its tests pass (unit, MockMvc, RTL and E2E) and coverage stays above
  80 %. Fixing bugs later costs more than testing now.
- **Small commits on feature branches**, merged to `main` when green, so progress is visible and reversible.

### Day 1: foundations, security and catalog (about 9 h)

| Time | Block | Result |
|---|---|---|
| 0:00 – 0:45 | Read the case, plan the phases, define the endpoints and the ER model | `docs/PLAN.md`, `database/ER.md` |
| 0:45 – 2:30 | Skeletons: SQL schema and seed, Spring Boot with entities and health check, React + MUI theme, Docker Compose, smoke E2E | "Hello world" through every layer |
| 2:30 – 4:30 | Authentication: register, login, JWT filter, roles, login/register screens with validation | Users can sign up and sign in |
| 4:30 – 7:30 | Catalog: Specifications search, CRUD for admins, catalog with filters, product detail | Products can be listed, searched and managed |
| 7:30 – 9:00 | Buffer, tests to 80 %, merge, notes for day 2 | `main` green |

### Day 2: orders, quality and delivery (about 9 h)

| Time | Block | Result |
|---|---|---|
| 0:00 – 2:30 | Cart (Redux, persisted) and order creation with stock locking | Customers can buy |
| 2:30 – 4:00 | Order history: paged API with owner check, orders screen, full-journey E2E | The required flow is complete |
| 4:00 – 5:30 | Hardening: responsive pass, accessibility, error and empty states, coverage gaps | Extras: responsive design, frontend tests |
| 5:30 – 7:30 | README (run, endpoints, decisions, challenges), this document, Swagger review | Documentation (20 % of the grade) |
| 7:30 – 9:00 | Demo video and screenshots, final run of every test suite from a clean `docker compose up`, delivery | Deliverables ready |

### If time runs short

Cut in this order, so the graded requirements stay intact:
1. Visual polish.
2. The admin screens (the API CRUD is required, the admin UI is not).
3. Dark mode.
4. The mobile E2E project.

What is never cut: the required screens, JWT security, the order rules, ≥ 80 % backend coverage, and the README.
Checkpoints at the end of each block compare progress with this plan, so a slip is caught after two hours, not at
the end of day 2.
