# ADR-003: Horizontal Scaling and Load Balancers

**Status:** Accepted  
**Date:** 2024-12-01

## Context

The Product Information Service and Shopping Cart Service handle workloads that are unpredictable — product search traffic can spike during promotions or external referrals. The architecture must support elastic horizontal scaling.

## Decision

- The **Product Information Service** is deployed as two instances behind an NGINX load balancer using a least-connections algorithm. This demonstrates horizontal scaling.
- The **Shopping Cart Service** is designed to be stateless per request (carts are keyed by session ID), making it horizontally scalable. In the local Docker Compose setup, a single instance is deployed; in production, it would sit behind an AWS ALB with auto-scaling.
- **NGINX** serves as the load balancer locally, mapping to the role of the AWS Application Load Balancer in production.

## Rationale

- **NGINX is lightweight and well-understood.** It adds minimal overhead and is easy to configure for upstream load balancing.
- **Least-connections strategy** distributes requests more evenly than round-robin when request processing times vary (e.g., complex product searches vs. simple detail lookups).
- **Stateless service design** enables any instance to handle any request, which is a prerequisite for horizontal scaling.

## Consequences

- The Product Service instances share the same MySQL database; the database could become a bottleneck under extreme load. This is acceptable for this scope and could be addressed with read replicas.
- The Cart Service uses in-memory storage, so carts are pinned to a single instance. In a multi-instance production setup, a shared store (e.g., Redis) would be needed.

## Alternatives Considered

- **HAProxy:** Equally capable but less commonly used in academic contexts.
- **Application-level load balancing:** More complex and less transparent than an infrastructure-level proxy.
