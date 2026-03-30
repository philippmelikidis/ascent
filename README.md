# ascent

A minimalist fashion brand web application built with a microservice architecture.

## Implemented Features

- Curated product catalogue backed by the Product Information Service
- Fashion configurator for customizable hoodies and pullovers with cart persistence
- Garment care sub-shop using the shared product and cart flow
- Impression / inspiration page with lazy-loaded gallery imagery and embedded YouTube process videos
- Community gallery with seeded user-created designs
- Basic address-based checkout flow with order confirmation
- Google Gemini powered AI Outfit Designer in the SSR web app

## Architecture

```
Browser → NGINX (3000) → Web Shop Backend (4000) → Product Service (5080, load-balanced)
                                                  → Cart Service (6060)
                                                  → MySQL (3306)
```

**Services:**

| Service | Port | Description |
|---------|------|-------------|
| NGINX | 3000 | Entry point / reverse proxy |
| Web Shop Backend | 4000 | Express + EJS server-side rendering |
| Product Service LB | 5080 | NGINX load balancer for product instances |
| Product Service | 5001, 5002 | Product catalogue REST API (2 instances) |
| Cart Service | 6060 | Shopping cart REST API |
| MySQL | 3306 | Product database |

See [docs/architecture.md](docs/architecture.md) for detailed architecture documentation, Mermaid diagrams, and component descriptions.

## Tech Stack

- **Runtime:** Node.js 20, TypeScript
- **Web framework:** Express 4
- **Templating:** EJS (server-side rendering)
- **Database:** MySQL 8 (via mysql2)
- **Load balancing:** NGINX
- **Containerisation:** Docker, Docker Compose

## Prerequisites

- [Docker](https://docs.docker.com/get-docker/) and [Docker Compose](https://docs.docker.com/compose/install/)
- Node.js 20+ (only needed for local development without Docker)

## Quick Start (Docker)

```bash
# Clone and start all services
cd ascent
docker compose up --build

# The site is available at http://localhost:3000

# Seed or refresh the product database
docker compose exec product-service-1 node dist/seed.js
```

## Local Development (without Docker)

If you prefer to run services directly:

### 1. Start MySQL

```bash
# Using Docker for just MySQL
docker run -d \
  --name ascent-mysql \
  -e MYSQL_ROOT_PASSWORD=root \
  -e MYSQL_DATABASE=ascent_products \
  -e MYSQL_USER=ascent \
  -e MYSQL_PASSWORD=ascent_dev_2024 \
  -p 3306:3306 \
  mysql:8.0
```

### 2. Install dependencies

```bash
cd services/product-service && npm install && cd ../..
cd services/cart-service && npm install && cd ../..
cd services/web-shop && npm install && cd ../..
```

### 3. Start services

Open three terminal windows:

```bash
# Terminal 1: Product Service
cd services/product-service
npm run dev

# Terminal 2: Cart Service
cd services/cart-service
npm run dev

# Terminal 3: Web Shop Backend
cd services/web-shop
npm run dev
```

### 4. Seed the database

```bash
cd services/product-service
npm run seed
```

Visit http://localhost:4000 to see the site.

## Environment Variables

See [.env.example](.env.example) for all configuration options. Key variables:

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | varies | Service port |
| `MYSQL_HOST` | localhost | MySQL host |
| `MYSQL_DATABASE` | ascent_products | Database name |
| `PRODUCT_SERVICE_URL` | http://localhost:5001 | Product Service URL |
| `CART_SERVICE_URL` | http://localhost:6060 | Cart Service URL |
| `GEMINI_API_KEY` | empty | Google Gemini API key for the AI Outfit Designer |
| `GEMINI_MODEL` | gemini-2.0-flash | Gemini model used by the AI Outfit Designer |

## Project Structure

```
ascent/
├── docker-compose.yml          # Full local stack
├── nginx/nginx.conf            # Reverse proxy + LB config
├── services/
│   ├── product-service/        # Product Information Microservice
│   ├── cart-service/           # Shopping Cart Microservice
│   └── web-shop/               # Web Shop Backend (SSR)
│       ├── views/              # EJS templates
│       ├── public/             # CSS, JS, images
│       └── src/                # TypeScript source
├── docs/
│   ├── architecture.md         # Architecture documentation + diagrams
│   └── adrs/                   # Architecture Decision Records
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

## Production Deployment (AWS)

See [DDR-006](docs/adrs/006-deployment-strategy.md) for the full deployment architecture.

**Summary:**

1. Provision an RDS MySQL 8 instance in a private subnet
2. Create three Elastic Beanstalk environments (Docker platform):
   - Web Shop Backend (single instance or load-balanced)
   - Product Service (load-balanced with auto-scaling, min: 2)
   - Cart Service (load-balanced with auto-scaling)
3. Configure environment variables in each EB environment
4. Set up an Application Load Balancer for the Web Shop as the public entry point
5. Run the seed script against the RDS instance

**Assumptions:**
- AWS account with VPC already configured
- Docker images pushed to ECR
- RDS accessible from EB environments via security groups
- HTTPS termination at the ALB level
