# ADR-007: Redis as the Shopping Cart Store

**Status:** Accepted
**Date:** 2026-05-29

## Context

The Shopping Cart Service must support elastic horizontal scaling (ADR-003). The original implementation kept carts in an in-process `Map`, which pins a cart to a single instance and breaks as soon as more than one instance runs behind a load balancer. The lecture's reference technology stack also explicitly includes Redis.

## Decision

Shopping carts are persisted in **Redis**, keyed by `cart:<sessionId>` as a JSON document, with a configurable TTL (`CART_TTL_SECONDS`, default 7 days). The Cart Service holds no cart state of its own. It runs as a single instance locally, but because all state is in Redis it can be scaled to multiple instances behind a load balancer without any code change.

## Rationale

- **Statelessness enables scaling:** With cart state in Redis, every Cart Service instance is interchangeable — the prerequisite for horizontal scaling.
- **Low latency:** Redis is an in-memory store ideally suited to session/cart workloads.
- **Automatic cleanup:** A per-cart TTL expires abandoned carts without a background job.
- **Durability:** Append-only persistence (AOF) lets cart data survive a Redis restart.

## Consequences

- Redis becomes a shared dependency and consistency point for the cart tier; it is started as its own container with a healthcheck, and the Cart Service waits for Redis before accepting traffic.
- In production, Redis maps to a managed service (Amazon ElastiCache) with no code change.

## Alternatives Considered

- **In-memory (original):** Simple but not horizontally scalable; rejected.
- **MySQL for carts:** Heavier and slower for ephemeral, high-churn session data; violates the lightweight cart design.
