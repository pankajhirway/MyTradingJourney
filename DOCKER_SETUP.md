# =====================================================
# Trading Journal - Docker Setup Guide
# =====================================================
# Complete guide to containerize and run the Trading Journal application
# =====================================================

## Prerequisites

- Docker (20.10+) and Docker Compose (2.0+) installed
- At least 4GB of RAM available for Docker
- Ports available: 3000, 5432, 5050, 6379

## Quick Start

### 1. Clone and Navigate
```bash
cd /home/z/my-project
```

### 2. Update Environment Variables (IMPORTANT!)

Edit `docker-compose.yml` to change default passwords:

```yaml
# In postgres service:
POSTGRES_PASSWORD: your_secure_postgres_password

# In pgadmin service:
PGADMIN_DEFAULT_PASSWORD: your_secure_pgadmin_password

# In app service:
JWT_SECRET: generate_with_openssl_rand_base64_32
```

### 3. Generate JWT Secret

```bash
# Generate a secure JWT secret
openssl rand -base64 32
```

Use this output for the `JWT_SECRET` in `docker-compose.yml`.

### 4. Start All Services

```bash
# Start PostgreSQL, pgAdmin, Redis, and the app
docker-compose up -d

# Or start in background with logs
docker-compose up
```

### 5. Wait for Services to be Healthy

Check status:
```bash
docker-compose ps
```

Wait until all services show "healthy" or "running".

### 6. Initialize Database

The SQL scripts in `db/sql/` will be automatically executed on first startup.

Or manually connect and run them:
```bash
# Connect to PostgreSQL container
docker-compose exec postgres psql -U postgres -d trading_journal

# Exit psql
\q
```

### 7. Access the Application

- **Trading Journal App**: http://localhost:3000
- **pgAdmin**: http://localhost:5050
  - Email: `admin@tradingjournal.local`
  - Password: `pgadmin_password_change_me`
  - Server: `postgres`
  - Username: `postgres`
  - Password: `postgres_password_change_me`
  - Database: `trading_journal`

### 8. Run Database Scripts (if not auto-executed)

```bash
# From host machine
docker-compose exec -T postgres psql -U postgres -d trading_journal < db/sql/01_create_schema.sql
docker-compose exec -T postgres psql -U postgres -d trading_journal < db/sql/02_authentication.sql
docker-compose exec -T postgres psql -U postgres -d trading_journal < db/sql/03_sample_data.sql
```

## Docker Compose Services

### PostgreSQL (postgres)
- **Image**: postgres:16-alpine
- **Port**: 5432
- **Data Volume**: postgres_data
- **Purpose**: Main database for Trading Journal

### pgAdmin (pgadmin)
- **Image**: dpage/pgadmin4:latest
- **Port**: 5050
- **Purpose**: Web-based PostgreSQL management
- **Access**: http://localhost:5050

### Redis (redis)
- **Image**: redis:7-alpine
- **Port**: 6379
- **Purpose**: Caching and session storage (optional, for future use)
- **Data Volume**: redis_data

### Trading Journal App (app)
- **Image**: Built from Dockerfile
- **Port**: 3000
- **Purpose**: Main application
- **Depends on**: PostgreSQL and Redis (both must be healthy)

## Docker Commands

### Start Services
```bash
docker-compose up -d          # Start in detached mode
docker-compose up              # Start with logs
```

### Stop Services
```bash
docker-compose down            # Stop and remove containers
docker-compose down -v         # Stop and remove containers + volumes (⚠️ deletes data)
```

### View Logs
```bash
# All services
docker-compose logs

# Specific service
docker-compose logs app
docker-compose logs postgres
docker-compose logs pgadmin
docker-compose logs redis

# Follow logs in real-time
docker-compose logs -f app
```

### Restart Services
```bash
# Restart specific service
docker-compose restart app
docker-compose restart postgres

# Restart all
docker-compose restart
```

### Scale Services (if needed)
```bash
# Scale app to 3 instances (with load balancer)
docker-compose up -d --scale app=3
```

### Execute Commands in Container
```bash
# Enter bash in app container
docker-compose exec app sh

# Execute a command
docker-compose exec app bun run db:generate

# Connect to PostgreSQL
docker-compose exec postgres psql -U postgres -d trading_journal

# List all databases
docker-compose exec postgres psql -U postgres -l
```

### Clean Up
```bash
# Remove stopped containers
docker-compose down --remove-orphans

# Remove all containers and volumes (⚠️ deletes all data)
docker-compose down -v --remove-orphans

# Remove images
docker-compose down --rmi all
```

## Dockerfile Stages

The Dockerfile uses a multi-stage build for optimization:

### Stage 1: Dependencies
- Copies package files
- Installs dependencies with bun
- Creates minimal base

### Stage 2: Builder
- Copies source code and dependencies
- Generates Prisma client
- Builds Next.js application
- Creates optimized production build

### Stage 3: Runner
- Minimal production image
- Only includes necessary files
- Runs as non-root user
- Health check enabled

## Volume Management

### PostgreSQL Data
```bash
# Location: postgres_data volume
# Back up PostgreSQL data
docker run --rm -v trading_journal_postgres_data:/data -v $(pwd):/backup \
  postgres:16-alpine tar czf /backup/postgres_backup.tar.gz /data

# Restore from backup
docker run --rm -v trading_journal_postgres_data:/data -v $(pwd):/backup \
  postgres:16-alpine tar xzf /backup/postgres_backup.tar.gz -C /
```

### Redis Data
```bash
# Location: redis_data volume
# Back up Redis data
docker run --rm -v trading_journal_redis:/data -v $(pwd):/backup \
  redis:7-alpine tar czf /backup/redis_backup.tar.gz /data
```

## Environment Configuration

### Production Environment

Create a production `.env` file:
```bash
# Create production env file
cat > .env.production << EOF
DATABASE_URL=postgresql://postgres:your_password@postgres:5432/trading_journal
JWT_SECRET=your_production_jwt_secret
JWT_EXPIRES_IN=86400
NODE_ENV=production
NEXT_PUBLIC_APP_URL=https://your-domain.com
EOF
```

Update `docker-compose.yml` to use production env:
```yaml
app:
  env_file:
    - .env.production
```

### Development Environment

For development, you can override environment:
```bash
docker-compose -f docker-compose.yml --env-file .env up
```

## Network Configuration

### Access from Other Containers

Services can communicate using service names:
```yaml
# From app container:
DATABASE_URL=postgresql://postgres:password@postgres:5432/trading_journal
REDIS_URL=redis://redis:6379
```

### Access from Host Machine

Use localhost with exposed ports:
```bash
# PostgreSQL:
postgresql://postgres:password@localhost:5432/trading_journal

# Redis:
redis://localhost:6379

# App:
http://localhost:3000
```

### Access from Other Machines

Use the host machine's IP address:
```bash
# Find your IP:
ip addr show eth0 | grep inet

# Then use:
postgresql://postgres:password@192.168.1.100:5432/trading_journal
```

## Health Checks

### Service Health Status
```bash
# Check all services
docker-compose ps

# Detailed health check
docker inspect trading_journal_app | grep -A 10 Health
docker inspect trading_journal_postgres | grep -A 10 Health
```

### Custom Health Check

Access the health endpoint:
```bash
# Create health check endpoint
curl http://localhost:3000/api/health
```

## Troubleshooting

### Port Already in Use
```bash
# Check what's using port 5432
lsof -i :5432

# Kill the process
kill -9 <PID>
```

### Container Won't Start
```bash
# View logs
docker-compose logs app

# Rebuild container
docker-compose up -d --force-recreate

# Clean build cache
docker-compose down
docker-compose build --no-cache
docker-compose up -d
```

### Database Connection Failed
```bash
# Check if PostgreSQL is ready
docker-compose exec postgres pg_isready

# View PostgreSQL logs
docker-compose logs postgres

# Test connection
docker-compose exec app sh -c "bunx prisma db push"
```

### Out of Memory
```bash
# Increase Docker memory limit
# In Docker Desktop settings
# Or run with memory limit
docker-compose up -d --memory="4g"
```

### Reset Everything
```bash
# WARNING: This deletes all data!
docker-compose down -v
docker system prune -a
docker volume prune -f
# Then start fresh
docker-compose up -d
```

## Production Deployment

### Using Docker Swarm
```bash
# Initialize swarm
docker swarm init

# Deploy stack
docker stack deploy -c docker-compose.yml trading_journal

# Scale services
docker service scale trading_journal_app=3
```

### Using Kubernetes (Optional)
```yaml
# k8s-deployment.yaml example
apiVersion: apps/v1
kind: Deployment
metadata:
  name: trading-journal
spec:
  replicas: 3
  selector:
    matchLabels:
      app: trading-journal
  template:
    metadata:
      labels:
        app: trading-journal
    spec:
      containers:
      - name: app
        image: trading-journal:latest
        ports:
        - containerPort: 3000
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: db-secret
              key: url
```

### Cloud Deployment Options

#### AWS ECS/Fargate
```bash
# Build and push to ECR
docker build -t <your-ecr-repo>/trading-journal .
docker push <your-ecr-repo>/trading-journal:latest

# Deploy using ECS CLI
ecs-cli compose --file docker-compose.yml up
```

#### Google Cloud Run
```bash
# Build and push to GCR
docker build -t gcr.io/<project>/trading-journal .
docker push gcr.io/<project>/trading-journal:latest

# Deploy to Cloud Run
gcloud run deploy trading-journal --image gcr.io/<project>/trading-journal
```

#### Azure Container Instances
```bash
# Build and push to ACR
docker build -t <registry>.azurecr.io/trading-journal .
docker push <registry>.azurecr.io/trading-journal:latest

# Deploy
az container create --resource-group trading-journal-rg \
  --name trading-journal --image <registry>.azurecr.io/trading-journal
```

## Security Best Practices

### 1. Change Default Passwords
Always update default passwords in `docker-compose.yml` before deployment.

### 2. Use Secrets Management
```bash
# Use Docker secrets
docker secret create jwt_secret "$(openssl rand -base64 32)"
docker secret create pg_password "$(openssl rand -base64 24)"

# Use in docker-compose.yml
secrets:
  jwt_secret:
    file: ./jwt_secret.txt
```

### 3. Run as Non-Root User
The Dockerfile already creates and runs as `nextjs` user (UID 1001).

### 4. Limit Container Capabilities
```yaml
# Add to docker-compose.yml
app:
  cap_drop:
    - ALL
  cap_add:
    - NET_BIND_SERVICE
  security_opt:
    - no-new-privileges:true
```

### 5. Use Read-Only Root Filesystem
```yaml
# Add to docker-compose.yml
app:
  read_only: true
  tmpfs:
    - /tmp
```

### 6. Enable Content Trust
```bash
# Enable Docker Content Trust
export DOCKER_CONTENT_TRUST=1
```

## Monitoring & Logging

### View Logs in Real-Time
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f app
```

### Centralized Logging
```yaml
# Add to docker-compose.yml
services:
  app:
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"
```

### Metrics Dashboard
```bash
# Install docker stats viewer
docker run -d -p 8080:8080 \
  -v /var/run/docker.sock:/var/run/docker.sock \
  alexellis2/htop-archer
```

## Backup & Restore

### Backup PostgreSQL
```bash
# Create backup
docker-compose exec postgres pg_dump -U postgres trading_journal > backup_$(date +%Y%m%d).sql

# Restore from backup
cat backup_20231226.sql | docker-compose exec -T postgres psql -U postgres -d trading_journal
```

### Backup Entire Application State
```bash
# Export docker-compose configuration
docker-compose config > docker-compose-backup.yml

# Backup volumes
docker run --rm -v trading_journal_postgres_data:/data -v $(pwd):/backup \
  alpine tar czf /backup/postgres_data.tar.gz /data

# Backup Redis
docker run --rm -v trading_journal_redis:/data -v $(pwd):/backup \
  alpine tar czf /backup/redis_data.tar.gz /data
```

## Performance Optimization

### Build Cache
```bash
# Use BuildKit for faster builds
export DOCKER_BUILDKIT=1
docker-compose build
```

### Multi-Platform Builds
```bash
# Build for multiple platforms
docker buildx build --platform linux/amd64,linux/arm64 -t trading-journal .
```

### Layer Caching
```bash
# Use cache mount for faster builds
docker-compose build --cache-from trading-journal:cache --cache-to trading-journal:cache
```

## Quick Reference

| Command | Description |
|---------|-------------|
| `docker-compose up -d` | Start all services |
| `docker-compose down` | Stop all services |
| `docker-compose logs -f app` | View app logs |
| `docker-compose restart app` | Restart app |
| `docker-compose exec app sh` | Enter container shell |
| `docker-compose ps` | List all services |
| `docker-compose pull` | Pull latest images |
| `docker-compose build` | Rebuild images |
| `docker-compose down -v` | Remove all data (⚠️) |

## Support & Documentation

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [PostgreSQL Docker Image](https://hub.docker.com/_/postgres)
- [Next.js Docker Deployment](https://nextjs.org/docs/deployment)

## Next Steps

1. ✅ Docker setup complete
2. ✅ Services configured
3. ✅ Ready to deploy

To deploy:
```bash
# Start the stack
docker-compose up -d

# Check status
docker-compose ps

# View logs
docker-compose logs -f

# Access the app
# Open browser to http://localhost:3000
```
