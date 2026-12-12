# Entity-relationship model

```mermaid
erDiagram
    USERS ||--o{ ORDERS : places
    ORDERS ||--|{ ORDER_ITEMS : contains
    PRODUCTS ||--o{ ORDER_ITEMS : "is ordered in"
    CATEGORIES ||--o{ PRODUCTS : groups

    USERS {
        bigint id PK
        varchar role "CUSTOMER | ADMIN (inheritance discriminator)"
        varchar email UK
        varchar password_hash
        varchar full_name
        varchar phone "Customer only"
        varchar shipping_address "Customer only"
    }
    CATEGORIES {
        bigint id PK
        varchar name UK
    }
    PRODUCTS {
        bigint id PK
        varchar name
        varchar description
        numeric price "> 0"
        int stock ">= 0"
        varchar image_url
        boolean active "soft delete"
        bigint category_id FK
    }
    ORDERS {
        bigint id PK
        bigint customer_id FK
        varchar status "PENDING | PAID | SHIPPED | CANCELLED"
        numeric total
    }
    ORDER_ITEMS {
        bigint id PK
        bigint order_id FK
        bigint product_id FK
        int quantity "> 0"
        numeric unit_price "price snapshot"
    }
```

Every table also has `created_at` and `updated_at` audit columns.

- **Many-to-many:** `ORDER_ITEMS` resolves the relation between orders and products and keeps the quantity and the price paid.
- **Inheritance:** `USERS` uses single-table inheritance. `role` is the discriminator for the `Customer` and `Administrator` JPA subclasses.
