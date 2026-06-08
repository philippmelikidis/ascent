# ADR-003: Horizontal Scaling and Load Balancers

**Status:** Accepted  
**Date:** 2024-12-01

## Context

The Product Information Service and Shopping Cart Service handle workloads that are unpredictable — product search traffic can spike during promotions or external referrals. The architecture must support elastic horizontal scaling.

## Decision

- The **Product Information Service** is deployed as two instances behind an NGINX load balancer using a least-connections algorithm. This demonstrates horizontal scaling.
- The **Shopping Cart Service** is fully stateless — carts are persisted in Redis (see ADR-007), not in service memory. It runs as a single instance locally, but because it holds no state it can be scaled horizontally behind a load balancer (or an AWS ALB with auto-scaling) exactly like the Product Service.
- **NGINX** serves as the load balancer locally, mapping to the role of the AWS Application Load Balancer in production.

## Rationale

- **NGINX is lightweight and well-understood.** It adds minimal overhead and is easy to configure for upstream load balancing.
- **Least-connections strategy** distributes requests more evenly than round-robin when request processing times vary (e.g., complex product searches vs. simple detail lookups).
- **Stateless service design** enables any instance to handle any request, which is a prerequisite for horizontal scaling.

## Consequences

- The Product Service instances share the same MySQL database; the database could become a bottleneck under extreme load. This is acceptable for this scope and could be addressed with read replicas.
- The Cart Service uses Redis as an external store, which becomes the consistency point for cart state. Redis is the prerequisite that lets the cart scale horizontally when needed (see ADR-007).

## Alternatives Considered

- **HAProxy:** Equally capable but less commonly used in academic contexts.
- **Application-level load balancing:** More complex and less transparent than an infrastructure-level proxy.
