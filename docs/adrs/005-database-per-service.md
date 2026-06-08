# ADR-005: Database-per-Service Pattern

**Status:** Accepted  
**Date:** 2024-12-01

## Context

In a microservice architecture, services can share a single database or each service can own its own database. The assignment requires the Database-per-Service pattern for the Product Information Service.

## Decision

Each service manages its own data store independently:

- **Product Information Service** → MySQL database (`ascent_products`)
- **Shopping Cart Service** → Redis store (cart state only; see ADR-007)
- **Web Shop Backend** → No data store (stateless orchestrator); image assets in MinIO (see ADR-008)

No service directly accesses another service's data store. All data access crosses service boundaries exclusively through REST APIs.

## Rationale

- **Loose coupling:** Services can evolve their data schemas independently. A schema change in the Product Service does not affect the Cart Service.
- **Independent deployability:** Each service can be deployed, scaled, and maintained without coordinating database changes with other teams.
- **Technology flexibility:** Each service can choose the most appropriate storage technology. The Product Service uses MySQL for structured, persistent data. The Cart Service uses in-memory storage for ephemeral session data.
- **Clear ownership:** The Product Service is the single source of truth for product data. The Web Shop Backend must go through the Product Service API to access any product information.

## Consequences

- Data that spans service boundaries (e.g., a cart item referencing a product) requires API calls rather than database joins. This adds latency but maintains clean boundaries.
- There is no cross-service transaction support. If the Product Service and Cart Service need to be updated atomically, a saga pattern or compensating transaction would be required (not needed for this scope).

## Alternatives Considered

- **Shared database:** Simpler but creates tight coupling between services and violates the microservice isolation principle.
