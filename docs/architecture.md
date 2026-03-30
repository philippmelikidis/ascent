# ascent — System Architecture

## Overview

ascent is a microservice-based web application for a minimalist fashion brand. The system is composed of four logical components communicating over HTTP REST APIs, backed by a MySQL database and load-balanced for horizontal scalability.

## Architecture Diagram

```mermaid
graph TB
    Browser["Browser"]

    subgraph "Entry Layer"
        NGINX["NGINX<br/>Reverse Proxy<br/>:3000"]
    end

    subgraph "Application Layer"
        WebShop["Web Shop Backend<br/>(Express + EJS SSR)<br/>:4000"]
    end

    subgraph "Service Layer"
        ProductLB["NGINX Load Balancer<br/>:5080"]
        CartService["Cart Service<br/>(Express)<br/>:6060"]

        ProductLB --> ProductSvc1["Product Service<br/>Instance 1<br/>:5001"]
        ProductLB --> ProductSvc2["Product Service<br/>Instance 2<br/>:5002"]
    end

    subgraph "Data Layer"
        MySQL["MySQL 8<br/>:3306"]
    end

    Browser -->|"HTTP"| NGINX
    NGINX -->|"Proxy"| WebShop
    WebShop -->|"REST API"| ProductLB
    WebShop -->|"REST API"| CartService
    ProductSvc1 -->|"SQL"| MySQL
    ProductSvc2 -->|"SQL"| MySQL
```

## Component Descriptions

### NGINX Reverse Proxy (Entry Point)

The entry-point NGINX instance listens on port 3000 and proxies all incoming requests to the Web Shop Backend. This decouples the public-facing port from the application server and provides a single point of entry that could be replaced by an AWS Application Load Balancer in production.

### Web Shop Backend

The SSR (server-side rendering) application built with Express and EJS. It receives HTTP requests from the browser, fetches data from the Product Service and Cart Service via their REST APIs, renders full HTML pages, and returns them to the browser. There is no client-side JavaScript framework; the only client-side script is a minimal theme toggle (~25 lines).

**Responsibilities:**
- Serve all user-facing pages (Home, Shop, Product Detail, Cart, About, Contact)
- Handle form submissions (contact form, add-to-cart, cart updates)
- Manage session IDs via cookies for cart association
- Static asset serving (CSS, JS, images)

### Product Information Service

A stateless REST microservice that owns all product data. It connects to a dedicated MySQL database (Database-per-Service pattern) and exposes endpoints for listing, searching, filtering, and retrieving individual products.

**Endpoints:**
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/products` | List products (supports `?search=` and `?category=` query params) |
| GET | `/api/products/categories` | List distinct categories |
| GET | `/api/products/:id` | Get product by ID |
| GET | `/health` | Health check |

This service is deployed with two instances behind an NGINX load balancer (least-connections algorithm) on port 5080 to demonstrate horizontal scalability.

### Shopping Cart Service

A stateless-per-request REST microservice that manages shopping carts in memory. Carts are keyed by session ID (a UUID assigned via cookie by the Web Shop Backend). Since carts are ephemeral and session-scoped, in-memory storage is appropriate and avoids the need for a second database.

**Endpoints:**
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/cart/:sessionId` | Get cart contents |
| POST | `/api/cart/:sessionId/items` | Add item to cart |
| PUT | `/api/cart/:sessionId/items/:productId` | Update item quantity |
| DELETE | `/api/cart/:sessionId/items/:productId` | Remove item from cart |
| GET | `/health` | Health check |

### NGINX Load Balancer (Product Service)

A second NGINX instance on port 5080 that distributes requests across the two Product Service instances using a least-connections strategy. This demonstrates elastic horizontal scaling in front of a service with unpredictable workload.

### MySQL Database

MySQL 8 stores the product catalogue. The schema is initialised automatically on first startup by the Product Service. A seed script populates initial product data (10 items).

## Deployment Diagram

```mermaid
graph LR
    subgraph "AWS VPC"
        subgraph "Public Subnet"
            ALB["Application Load Balancer"]
        end

        subgraph "Private Subnet"
            EB1["Elastic Beanstalk<br/>Web Shop"]
            EB2["Elastic Beanstalk<br/>Product Service<br/>(Auto Scaling Group)"]
            EB3["Elastic Beanstalk<br/>Cart Service<br/>(Auto Scaling Group)"]
        end

        subgraph "Data Subnet"
            RDS["Amazon RDS<br/>MySQL 8"]
        end
    end

    Internet["Internet"] --> ALB
    ALB --> EB1
    EB1 --> EB2
    EB1 --> EB3
    EB2 --> RDS
```

## Component Interaction Sequence

```mermaid
sequenceDiagram
    participant B as Browser
    participant N as NGINX
    participant W as Web Shop
    participant P as Product Service (via LB)
    participant C as Cart Service

    B->>N: GET /shop
    N->>W: Proxy request
    W->>P: GET /api/products
    P-->>W: Product list JSON
    W-->>N: Rendered HTML
    N-->>B: HTML page

    B->>N: POST /product/1/add-to-cart
    N->>W: Proxy request
    W->>P: GET /api/products/1
    P-->>W: Product JSON
    W->>C: POST /api/cart/{sessionId}/items
    C-->>W: 201 Created
    W-->>N: 302 Redirect /cart
    N-->>B: Redirect

    B->>N: GET /cart
    N->>W: Proxy request
    W->>C: GET /api/cart/{sessionId}
    C-->>W: Cart JSON
    W-->>N: Rendered HTML
    N-->>B: Cart page
```

## Data Flow

1. The browser makes a request to NGINX on port 3000
2. NGINX proxies the request to the Web Shop Backend on port 4000
3. The Web Shop Backend calls the appropriate microservice APIs:
   - Product data → Product Service (via load balancer on port 5080)
   - Cart data → Cart Service (port 6060)
4. The microservice returns JSON data
5. The Web Shop Backend renders an EJS template with the data
6. The fully-rendered HTML page is returned to the browser

No product data is hardcoded in the Web Shop Backend. All product information flows through the Product Information Service API, enforcing the microservice boundary.
