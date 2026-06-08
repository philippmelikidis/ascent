# ascent

A Cloud-Native web application for a fictional **fashion design studio**, built with a microservice architecture. Project topic: *Fashion Design Studio* (Cloud-based Web Application Development, HHZ / Hochschule Reutlingen).

## Implemented Features

- Graphical fashion **configurator** (customizable hoodies and pullovers) with cart persistence and a rudimentary address-based **order** flow
- **Care-products shop** (Pflegemittel) using the shared product and cart flow, with shopping cart and checkout
- **Impressions** page with lazy-loaded gallery imagery and embedded YouTube process videos
- **Community** gallery with seeded user-created designs
- **AI Outfit Designer** powered by Google Gemini (with a graceful demo-mode fallback when no API key is set)

## Architecture

```
Browser
  → NGINX reverse proxy (:3000)
    → Web Shop Backend — Express + EJS SSR (:4000)
        → Product LB (NGINX :5080) → Product Service ×2 (:5001/:5002) → MySQL (:3306)
        → Cart Service (:6060, stateless) → Redis (:6379)
        → MinIO object storage (:9000)  [image assets, streamed via /images]
        ⇢ Google Gemini (external, AI feature)
```

**Services:**

| Service | Port | Description |
|---------|------|-------------|
| NGINX | 3000 | Public entry point / reverse proxy |
| Web Shop Backend | 4000 | Express + EJS server-side rendering |
| Product LB | 5080 | NGINX load balancer for product instances |
| Product Service | 5001, 5002 | Product catalogue REST API (2 instances) |
| Cart Service | 6060 | Shopping cart REST API (stateless, Redis-backed) |
| MySQL | 3306 | Product Information database |
| Redis | 6379 | Shopping cart store |
| MinIO | 9000 / 9001 | S3-compatible object storage (API / console) |

The submission-ready architecture description (Logical System Architecture, Component Descriptions, ADRs, DDRs) is **`Architekturbeschreibung_ascent.pdf`** in the project root. See also [docs/architecture.md](docs/architecture.md) for the developer-facing companion with Mermaid diagrams.

## Tech Stack

- **Frontend:** HTML, CSS, vanilla JavaScript, EJS (server-side rendering)
- **Backend:** Node.js 20, TypeScript, Express 4
- **Database:** MySQL 8 (via mysql2)
- **Cart store:** Redis 7
- **Object storage:** MinIO (S3-compatible)
- **Load balancing / proxy:** NGINX
- **AI:** Google Gemini
- **Containerisation:** Docker, Docker Compose

## Prerequisites

- [Docker](https://docs.docker.com/get-docker/) and [Docker Compose](https://docs.docker.com/compose/install/)
- Node.js 20+ (only needed for local development without Docker)

## Quick Start (Docker)

```bash
cd ascent
docker compose up --build
```

That's it. The entire system — including MySQL, Redis and MinIO — starts with a single command:

- The site is available at **http://localhost:3000**
- The MinIO console is at **http://localhost:9001** (user `minioadmin`, password `minioadmin`)

No manual steps are required: the Product Service **automatically initialises the schema and seeds the catalogue** on startup, and the Web Shop Backend **automatically uploads image assets into MinIO** on startup. Both operations are idempotent.

### Enabling the AI feature (optional)

The AI Outfit Designer works without a key (demo mode). To enable live generation, provide a Google Gemini API key:

```bash
echo "GEMINI_API_KEY=your_key_here" > .env
docker compose up --build
```

## Local Development (without Docker)

If you prefer to run services directly, start the three backing services first (e.g. via Docker), then run each Node service.

### 1. Start backing services

```bash
docker run -d --name ascent-mysql \
  -e MYSQL_ROOT_PASSWORD=root -e MYSQL_DATABASE=ascent_products \
  -e MYSQL_USER=ascent -e MYSQL_PASSWORD=ascent_dev_2024 \
  -p 3306:3306 mysql:8.0

docker run -d --name ascent-redis -p 6379:6379 redis:7-alpine

docker run -d --name ascent-minio -p 9000:9000 -p 9001:9001 \
  -e MINIO_ROOT_USER=minioadmin -e MINIO_ROOT_PASSWORD=minioadmin \
  minio/minio server /data --console-address ":9001"
```

### 2. Install dependencies

```bash
cd services/product-service && npm install && cd ../..
cd services/cart-service && npm install && cd ../..
cd services/web-shop && npm install && cd ../..
```

### 3. Start services

Open three terminals (set the connection env vars to `localhost`):

```bash
# Terminal 1: Product Service
cd services/product-service
MYSQL_HOST=localhost npm run dev

# Terminal 2: Cart Service
cd services/cart-service
REDIS_URL=redis://localhost:6379 npm run dev

# Terminal 3: Web Shop Backend
cd services/web-shop
MINIO_ENDPOINT=localhost PRODUCT_SERVICE_URL=http://localhost:5001 \
  CART_SERVICE_URL=http://localhost:6060 npm run dev
```

Visit http://localhost:4000.

## Environment Variables

See [.env.example](.env.example) for all options. `docker compose up` works **without** a `.env`; every value has a default baked into `docker-compose.yml`.

| Variable | Default | Description |
|----------|---------|-------------|
| `MYSQL_HOST` | mysql | MySQL host |
| `MYSQL_DATABASE` | ascent_products | Database name |
| `REDIS_URL` | redis://redis:6379 | Redis connection URL (cart store) |
| `CART_TTL_SECONDS` | 604800 | Cart expiry (seconds) |
| `MINIO_ENDPOINT` | minio | MinIO host |
| `MINIO_PORT` | 9000 | MinIO S3 API port |
| `MINIO_ACCESS_KEY` / `MINIO_SECRET_KEY` | minioadmin | MinIO credentials |
| `MINIO_BUCKET` | ascent-assets | Bucket for image assets |
| `PRODUCT_SERVICE_URL` | http://product-lb:5080 | Product Service (via LB) |
| `CART_SERVICE_URL` | http://cart-service:6060 | Cart Service |
| `GEMINI_API_KEY` | empty | Google Gemini API key (AI feature) |
| `GEMINI_MODEL` | gemini-2.0-flash | Gemini model |

## Project Structure

```
ascent/
├── Architekturbeschreibung_ascent.pdf  # Architecture description (submission)
├── docker-compose.yml                  # Full local stack (one-command startup)
├── nginx/                              # Reverse proxy + product/cart LB configs
├── services/
│   ├── product-service/                # Product Information Microservice (MySQL)
│   ├── cart-service/                   # Shopping Cart Microservice (Redis)
│   └── web-shop/                       # Web Shop Backend (SSR, MinIO, Gemini)
│       ├── views/                      # EJS templates
│       ├── public/                     # CSS, JS, seed images
│       └── src/                        # TypeScript source
├── docs/
│   ├── architecture.md                 # Architecture documentation + diagrams
│   └── adrs/                           # Architecture Decision Records
└── .env.example
```

## Architecture Decision Records

| ADR | Title |
|-----|-------|
| [001](docs/adrs/001-microservice-architecture.md) | Microservice Architecture |
| [002](docs/adrs/002-server-side-rendering.md) | Exclusive Server-Side Rendering |
| [003](docs/adrs/003-horizontal-scaling.md) | Horizontal Scaling and Load Balancers |
| [004](docs/adrs/004-mysql-product-database.md) | MySQL for Product Information Service |
| [005](docs/adrs/005-database-per-service.md) | Database-per-Service Pattern |
| [006](docs/adrs/006-deployment-strategy.md) | Deployment on AWS Elastic Beanstalk |
| [007](docs/adrs/007-redis-cart-store.md) | Redis as the Shopping Cart Store |
| [008](docs/adrs/008-minio-object-storage.md) | MinIO Object Storage for Binary Assets |
