# ADR-001: Microservice Architecture

**Status:** Accepted  
**Date:** 2024-12-01

## Context

The system needs to serve a web shop with product browsing, search, and shopping cart functionality. The university assignment requires a cloud-oriented architecture with independently scalable components.

## Decision

We adopt a microservice architecture with three distinct services:

1. **Web Shop Backend** — server-side rendering, page composition, session management
2. **Product Information Service** — product catalogue CRUD and search
3. **Shopping Cart Service** — ephemeral cart management

Services communicate exclusively via synchronous HTTP REST APIs.

## Rationale

- **Independent scalability:** The Product Service can be scaled horizontally under increased search load without affecting the Cart Service or web frontend.
- **Separation of concerns:** Each service has a single, well-defined responsibility and can be developed, tested, and deployed independently.
- **Cloud-native fit:** This decomposition maps naturally to AWS Elastic Beanstalk environments, each with its own auto-scaling group.
- **Simplicity:** Three services strike a balance between monolith and over-decomposition. The domain is small enough that more services would add unnecessary operational complexity.

## Consequences

- Network calls between services add latency compared to in-process calls.
- Operational complexity increases (multiple deployments, health monitoring per service).
- Data consistency must be managed across service boundaries (accepted trade-off for this scope).

## Alternatives Considered

- **Monolith:** Simpler to develop but does not meet the assignment's scalability requirements.
- **Event-driven architecture:** Overkill for this scope; synchronous REST is sufficient and easier to reason about.
