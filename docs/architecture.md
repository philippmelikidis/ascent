# ascent — System Architecture

## Overview

ascent is a Cloud-Native, microservice-based web application for a fictional fashion design studio. The system is decomposed into loosely-coupled components that communicate exclusively over HTTP REST APIs. State is consistently externalised from the services: product data lives in **MySQL**, shopping carts in **Redis**, and all binary image assets in a **MinIO** (S3-compatible) object store. The Product Information Service runs as multiple instances behind an NGINX load balancer for elastic horizontal scaling; the Shopping Cart Service is stateless (Redis-backed) and runs as a single instance locally but is designed to scale the same way.

> The authoritative, submission-ready architecture description is `Architekturbeschreibung_ascent.pdf` in the project root (Logical System Architecture, Component Descriptions, ADRs, DDRs). This file is the developer-facing companion.

## Architecture Diagram

```mermaid
graph TB
    Browser["Web Browser"]

    subgraph "Entry / Presentation Tier"
        NGINX["NGINX Reverse Proxy<br/>:3000"]
        WebShop["Web Shop Backend<br/>Express + EJS (SSR)<br/>:4000"]
    end

    subgraph "Business Logic Tier (elastic horizontal scaling)"
        ProductLB["Product LB<br/>NGINX :5080"]
        ProductSvc1["Product Service 1<br/>:5001"]
        ProductSvc2["Product Service 2<br/>:5002"]
        CartSvc["Cart Service<br/>(stateless)<br/>:6060"]
        ProductLB --> ProductSvc1
        ProductLB --> ProductSvc2
    end

    subgraph "Data Tier (per-service stores)"
        MySQL["MySQL 8<br/>Product Information DB<br/>:3306"]
        Redis["Redis<br/>Shopping Cart Store<br/>:6379"]
        MinIO["MinIO<br/>Object Storage (S3)<br/>:9000"]
    end

    Gemini["Google Gemini<br/>Generative AI (external)"]

    Browser -->|"HTTPS"| NGINX
    NGINX -->|"Proxy"| WebShop
    WebShop -->|"REST API"| ProductLB
    WebShop -->|"REST API"| CartSvc
    WebShop -->|"image stream"| MinIO
    WebShop -.->|"HTTPS (AI feature)"| Gemini
    ProductSvc1 -->|"SQL"| MySQL
    ProductSvc2 -->|"SQL"| MySQL
    CartSvc -->|"GET/SET"| Redis
```

## Component Descriptions

### NGINX Reverse Proxy (Entry Point)

The entry-point NGINX instance listens on port 3000 and proxies all incoming requests to the Web Shop Backend. This decouples the public-facing port and TLS termination from the application server and provides a single point of entry that maps to an AWS Application Load Balancer in production.

### Web Shop Backend

The SSR (server-side rendering) application built with Express and EJS. It receives HTTP requests, fetches data from the Product Service and Cart Service via their REST APIs, **streams image assets from MinIO** via the `/images/*` route, integrates **Google Gemini** for the AI feature, renders full HTML pages, and returns them to the browser. The only client-side scripts are the configurator preview and a theme toggle (vanilla JS).

**Responsibilities:**
- Serve all user-facing pages (Home, Configurator, Care Shop, Product, Cart, Checkout, Impressions, Community, AI Outfit Designer)
- Handle form submissions (add-to-cart, cart updates, checkout, contact)
- Manage session IDs via cookies for cart association
- Stream image assets from MinIO; serve CSS/JS static assets
- Call Google Gemini for the AI Outfit Designer (graceful fallback without an API key)

### Product Information Service

A stateless REST microservice that owns all product data. It connects to a dedicated MySQL database (Database-per-Service pattern) and exposes endpoints for listing, searching, filtering, and retrieving products. The schema is initialised and the catalogue seeded **automatically and idempotently on startup** (guarded by a MySQL advisory lock so only one instance seeds).

**Endpoints:**
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/products` | List products (supports `?search=` and `?category=`) |
| GET | `/api/products/categories` | List distinct categories |
| GET | `/api/products/:id` | Get product by ID |
| GET | `/health` | Health check |

Deployed as two instances behind an NGINX load balancer (least-connections) on port 5080.

### Shopping Cart Service

A **fully stateless** REST microservice that manages shopping carts. Carts are keyed by session ID (a UUID assigned via cookie by the Web Shop Backend) and persisted in **Redis** under `cart:<sessionId>` with a TTL. Because no cart state lives in the service, any instance can serve any request; it runs as a single instance locally (port 6060) and can be scaled horizontally behind a load balancer exactly like the Product Service.

**Endpoints:**
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/cart/:sessionId` | Get cart contents |
| POST | `/api/cart/:sessionId/items` | Add item to cart |
| PUT | `/api/cart/:sessionId/items/:productId` | Update item quantity |
| DELETE | `/api/cart/:sessionId/items/:productId` | Remove item from cart |
| DELETE | `/api/cart/:sessionId` | Clear cart (after checkout) |
| GET | `/health` | Health check (reports Redis connectivity) |

### NGINX Load Balancer (Product Service)

An NGINX instance distributes requests across the two Product Service instances (port 5080) using a least-connections strategy. This realises elastic horizontal scaling in the business-logic tier. The stateless Cart Service can be placed behind the same kind of load balancer when its workload requires it.

### MySQL Database (Product Information DB)

MySQL 8 stores the product catalogue. The schema is initialised automatically on first startup and the catalogue is seeded on startup. Accessible only to the Product Information Service (Database-per-Service).

### Redis (Shopping Cart Store)

Redis is the shared, low-latency store for shopping carts, enabling stateless, horizontally-scalable cart instances. Append-only persistence survives restarts; a per-cart TTL cleans up abandoned sessions automatically.

### MinIO (Object Storage)

MinIO is an S3-compatible object store holding all image assets (product photography, community designs, impressions). On startup the Web Shop Backend idempotently uploads the bundled seed images into the bucket and afterwards streams every image straight from MinIO via `/images/*`. In production this swaps for Amazon S3 without code changes.

### Google Gemini (External AI Service)

An external generative-AI service called over HTTPS by the Web Shop Backend to power the AI Outfit Designer. The API key never leaves the server; without a key the page stays available in a clearly-communicated demo mode.

## Deployment Diagram

```mermaid
graph LR
    Internet["Internet"] --> ALB["Application Load Balancer"]
    subgraph "AWS VPC"
        ALB --> EB1["Elastic Beanstalk<br/>Web Shop"]
        EB1 --> EB2["Elastic Beanstalk<br/>Product Service (ASG)"]
        EB1 --> EB3["Elastic Beanstalk<br/>Cart Service (ASG)"]
        EB2 --> RDS["Amazon RDS<br/>MySQL 8"]
        EB3 --> EC["Amazon ElastiCache<br/>Redis"]
        EB1 --> S3["Amazon S3<br/>(image assets)"]
    end
```

Local backing services map to managed AWS services in production: MySQL → Amazon RDS, Redis → Amazon ElastiCache, MinIO → Amazon S3 (same S3 API).

## Data Flow

1. The browser makes a request to NGINX on port 3000.
2. NGINX proxies the request to the Web Shop Backend on port 4000.
3. The Web Shop Backend calls the appropriate microservice APIs:
   - Product data → Product Service (via load balancer on port 5080)
   - Cart data → Cart Service (port 6060), which reads/writes Redis
   - Image assets → streamed from MinIO via `/images/*`
4. The microservice returns JSON data.
5. The Web Shop Backend renders an EJS template with the data.
6. The fully-rendered HTML page is returned to the browser.

No product data is hardcoded in the Web Shop Backend. All product information flows through the Product Information Service API, enforcing the microservice boundary.
