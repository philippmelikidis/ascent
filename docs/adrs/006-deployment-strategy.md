# DDR-006: Deployment on AWS Elastic Beanstalk

**Status:** Accepted  
**Date:** 2024-12-01

## Context

The system needs a deployment strategy that is realistic for a cloud-based web application assignment. AWS Elastic Beanstalk is specified as the target PaaS environment.

## Decision

Deploy each service as a separate AWS Elastic Beanstalk environment:

| Service | EB Environment | Scaling |
|---------|---------------|---------|
| Web Shop Backend | Single instance or load-balanced | Fixed (1–2 instances) |
| Product Service | Load-balanced | Auto-scaling (2–N instances) |
| Cart Service | Load-balanced | Auto-scaling (1–N instances) |
| MySQL | Amazon RDS (not EB) | Managed |

## Deployment Architecture

```
Internet → ALB → Web Shop EB Environment
                      ├── → Product Service EB Environment (ASG) → RDS MySQL
                      └── → Cart Service EB Environment (ASG)
```

### Service Communication in AWS

- **Web Shop → Product Service:** Via internal ALB DNS name of the Product Service EB environment
- **Web Shop → Cart Service:** Via internal ALB DNS name of the Cart Service EB environment
- Service URLs are configured via EB environment variables

### Database

- MySQL is deployed as an Amazon RDS instance in a private subnet
- The Product Service connects using environment variables configured in EB
- RDS handles backups, patching, and failover

## EB Configuration

Each service uses a `Dockerrun.aws.json` (single-container Docker) or the standard Node.js platform:

```json
{
  "AWSEBDockerrunVersion": "1",
  "Image": {
    "Name": "ascent-product-service:latest",
    "Update": "true"
  },
  "Ports": [
    { "ContainerPort": "5001" }
  ]
}
```

### Auto-Scaling Policy (Product Service)

- **Min instances:** 2
- **Max instances:** 6
- **Scale-up trigger:** Average CPU > 60% for 5 minutes
- **Scale-down trigger:** Average CPU < 30% for 10 minutes

## Local Development vs. Production Mapping

| Local (Docker Compose) | Production (AWS) |
|---|---|
| NGINX reverse proxy | ALB |
| NGINX product LB | EB internal ALB |
| MySQL container | RDS MySQL |
| Docker containers | EB Docker environments |
| Port-based routing | DNS-based routing |

## Rationale

- **Managed infrastructure:** EB handles provisioning, load balancing, auto-scaling, and health monitoring. This reduces operational burden.
- **Docker compatibility:** The same Dockerfiles used locally work in EB Docker environments, ensuring consistency.
- **RDS for MySQL:** Managed databases provide automated backups, patching, and multi-AZ failover without custom setup.

## Alternatives Considered

- **ECS/Fargate:** More flexible but requires more configuration (task definitions, service discovery). EB is simpler for this scope.
- **EKS (Kubernetes):** Significantly more complex to manage. Overkill for three services.
- **Lambda:** Not suitable for long-running Express servers with SSR.
