# ADR-004: MySQL for Product Information Service

**Status:** Accepted  
**Date:** 2024-12-01

## Context

The Product Information Service needs a persistent data store for the product catalogue. The assignment specifies a relational MySQL database.

## Decision

MySQL 8 is used as the database for the Product Information Service. The `mysql2` Node.js driver is used with connection pooling.

## Rationale

- **Assignment requirement:** MySQL is explicitly mandated for the Product Information Service.
- **Relational fit:** Product data has a fixed schema (name, price, category, sizes, etc.) that maps well to a relational model.
- **Mature ecosystem:** MySQL 8 is widely supported, well-documented, and available as a managed service on AWS (Amazon RDS).
- **`mysql2` driver:** Provides Promise-based API, prepared statements (SQL injection prevention), and connection pooling out of the box.

## Schema Design

The product table is intentionally simple:

```sql
CREATE TABLE products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    category VARCHAR(100) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    description TEXT NOT NULL,
    details TEXT,
    sizes JSON NOT NULL,
    image VARCHAR(500) NOT NULL,
    featured BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

The `sizes` column uses the MySQL JSON type to store an array of available sizes, avoiding the need for a separate sizes table in this small-scale application.

## Consequences

- The Product Service is coupled to MySQL. Replacing the database would require changes to the data access layer.
- Schema migrations must be managed carefully in production. For this project scope, the schema is initialised on startup.
