# Deployment Guide

## Production Deployment

### Prerequisites

- Docker & Docker Compose
- PostgreSQL 15+
- Redis 7+
- Domain name with SSL certificate
- Minimum 2GB RAM, 2 CPU cores

### Environment Setup

1. **Create production environment file**

```bash
cp backend/algorithm/.env.example .env.production
```

2. **Configure production settings**

```env
# Database - Use managed PostgreSQL (AWS RDS, DigitalOcean, etc.)
DATABASE_URL=postgresql://user:password@your-db-host:5432/fair_dispatch

# Redis - Use managed Redis (AWS ElastiCache, Redis Cloud, etc.)
REDIS_URL=redis://your-redis-host:6379

# External APIs
OPENWEATHER_API_KEY=your_production_key
GOOGLE_MAPS_API_KEY=your_production_key

# Security
CORS_ORIGINS=https://yourdomain.com,https://api.yourdomain.com

# Performance
PORT=8000
HOST=0.0.0.0
```

### Docker Deployment

#### Option 1: Docker Compose (Recommended for VPS)

```bash
# Build and start services
docker-compose -f docker-compose.prod.yml up -d

# Check logs
docker-compose logs -f algorithm-service

# Stop services
docker-compose down
```

#### Option 2: Kubernetes

```bash
# Apply configurations
kubectl apply -f k8s/

# Check status
kubectl get pods -n fair-dispatch

# Scale algorithm service
kubectl scale deployment algorithm-service --replicas=3
```

### Database Setup

1. **Create database**

```bash
createdb fair_dispatch
```

2. **Run migrations**

```bash
psql -h your-db-host -U user -d fair_dispatch -f backend/database/schema.sql
```

3. **Create indexes**

All indexes are included in schema.sql

4. **Backup strategy**

```bash
# Daily backup
pg_dump -h your-db-host -U user fair_dispatch > backup_$(date +%Y%m%d).sql

# Restore
psql -h your-db-host -U user fair_dispatch < backup_20240204.sql
```

### Redis Setup

1. **Configure persistence**

```bash
redis-cli CONFIG SET appendonly yes
redis-cli CONFIG SET save "900 1 300 10 60 10000"
```

2. **Set memory policy**

```bash
redis-cli CONFIG SET maxmemory 2gb
redis-cli CONFIG SET maxmemory-policy allkeys-lru
```

### Nginx Configuration

```nginx
upstream algorithm_service {
    server localhost:8000;
    server localhost:8001;  # If running multiple instances
}

server {
    listen 80;
    server_name api.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name api.yourdomain.com;

    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    location / {
        proxy_pass http://algorithm_service;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # Timeouts
        proxy_connect_timeout 60s;
        proxy_send_timeout 60s;
        proxy_read_timeout 60s;
    }

    location /health {
        proxy_pass http://algorithm_service/health;
        access_log off;
    }
}
```

### SSL Certificate (Let's Encrypt)

```bash
# Install certbot
sudo apt install certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d api.yourdomain.com

# Auto-renewal
sudo certbot renew --dry-run
```

### Monitoring

#### Application Monitoring

```python
# Add to main.py
from prometheus_fastapi_instrumentator import Instrumentator

Instrumentator().instrument(app).expose(app)
```

#### Prometheus Configuration

```yaml
scrape_configs:
  - job_name: 'fair-dispatch'
    static_configs:
      - targets: ['localhost:8000']
```

#### Grafana Dashboard

Import dashboard JSON from `monitoring/grafana-dashboard.json`

Key metrics:
- Request rate
- Response time (p50, p95, p99)
- Error rate
- Assignment calculation time
- Gini coefficient trends

### Logging

#### Structured Logging

```python
import structlog

logger = structlog.get_logger()
logger.info("assignment_calculated", 
            job_count=len(jobs), 
            computation_time=comp_time)
```

#### Log Aggregation

**Option 1: ELK Stack**
```bash
docker-compose -f docker-compose.logging.yml up -d
```

**Option 2: Cloud Logging**
- AWS CloudWatch
- Google Cloud Logging
- Datadog

### Scaling

#### Horizontal Scaling

```bash
# Add more algorithm service instances
docker-compose up -d --scale algorithm-service=3
```

#### Load Balancing

Use Nginx or cloud load balancer to distribute requests.

#### Database Scaling

- Read replicas for queries
- Connection pooling (already implemented)
- Query optimization

#### Cache Scaling

- Redis Cluster for high availability
- Separate cache for different data types

### Security

#### API Security

1. **Add API key authentication**

```python
from fastapi import Security, HTTPException
from fastapi.security import APIKeyHeader

api_key_header = APIKeyHeader(name="X-API-Key")

def verify_api_key(api_key: str = Security(api_key_header)):
    if api_key not in VALID_API_KEYS:
        raise HTTPException(status_code=403)
```

2. **Rate limiting**

```python
from slowapi import Limiter
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter

@app.get("/api/v1/assignments/calculate")
@limiter.limit("100/minute")
async def calculate_assignments():
    ...
```

#### Database Security

- Use strong passwords
- Enable SSL/TLS connections
- Regular security updates
- Principle of least privilege

#### Network Security

- Firewall rules
- VPC/private network
- DDoS protection
- SSL/TLS everywhere

### Backup & Recovery

#### Database Backup

```bash
# Automated daily backup
0 2 * * * pg_dump -h db-host -U user fair_dispatch | gzip > /backups/db_$(date +\%Y\%m\%d).sql.gz
```

#### Application Backup

```bash
# Backup configuration
tar -czf config_backup.tar.gz .env backend/algorithm/.env
```

#### Disaster Recovery Plan

1. **RPO**: 24 hours (daily backups)
2. **RTO**: 1 hour (restore from backup)
3. **Backup locations**: Primary + off-site
4. **Testing**: Monthly restore tests

### Performance Optimization

#### Database Optimization

```sql
-- Analyze tables regularly
ANALYZE delivery_persons;
ANALYZE delivery_jobs;
ANALYZE assignments;

-- Vacuum to reclaim space
VACUUM ANALYZE;

-- Check slow queries
SELECT * FROM pg_stat_statements 
ORDER BY total_time DESC LIMIT 10;
```

#### Application Optimization

1. **Enable caching**
   - Set `ENABLE_CACHING=true`
   - Adjust cache TTLs

2. **Optimize scoring**
   - Use vectorized operations
   - Cache fairness metrics

3. **Database connection pooling**
   - Already configured (2-10 connections)

### Health Checks

#### Endpoint

```bash
curl https://api.yourdomain.com/health
```

#### Kubernetes Liveness Probe

```yaml
livenessProbe:
  httpGet:
    path: /health
    port: 8000
  initialDelaySeconds: 30
  periodSeconds: 10
```

#### Uptime Monitoring

Use services like:
- UptimeRobot
- Pingdom
- StatusCake

### Maintenance

#### Regular Tasks

**Daily**:
- Check logs for errors
- Monitor Gini coefficient
- Review fairness alerts

**Weekly**:
- Analyze performance metrics
- Review contested assignments
- Database maintenance (VACUUM)

**Monthly**:
- Security updates
- Backup restore test
- Performance tuning

#### Updates

```bash
# Pull latest code
git pull origin main

# Rebuild containers
docker-compose build

# Rolling update (zero downtime)
docker-compose up -d --no-deps --build algorithm-service
```

### Cost Optimization

#### Infrastructure Costs

**Estimated Monthly Costs**:
- Database (managed PostgreSQL): $50-200
- Redis (managed): $20-100
- Compute (VPS/Cloud): $20-100
- Total: $90-400/month

**Optimization Tips**:
- Use spot instances for non-critical tasks
- Implement auto-scaling
- Optimize database queries
- Use CDN for static assets

### Troubleshooting

#### High Response Times

```bash
# Check database connections
SELECT count(*) FROM pg_stat_activity;

# Check Redis memory
redis-cli INFO memory

# Check application logs
docker-compose logs algorithm-service | grep ERROR
```

#### High Gini Coefficient

1. Check algorithm weights
2. Review fairness thresholds
3. Analyze driver distribution
4. Check for data quality issues

#### Service Won't Start

```bash
# Check logs
docker-compose logs algorithm-service

# Common issues:
- Database connection failed → Check DATABASE_URL
- Redis connection failed → Check REDIS_URL
- Port already in use → Change PORT in .env
```

### Support

For production support:
- Email: support@fair-dispatch.com
- Slack: #fair-dispatch-support
- On-call: +1-XXX-XXX-XXXX
