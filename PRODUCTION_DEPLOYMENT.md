# EPAL Marketplace - Production Deployment on Ubuntu 24.04

**Complete Guide for Bare Metal Server Installation**

---

## Table of Contents

1. [Server Requirements](#server-requirements)
2. [Initial Server Setup](#initial-server-setup)
3. [Install Dependencies](#install-dependencies)
4. [PostgreSQL Installation & Configuration](#postgresql-installation--configuration)
5. [Redis Installation & Configuration](#redis-installation--configuration)
6. [Node.js & Application Setup](#nodejs--application-setup)
7. [Environment Configuration](#environment-configuration)
8. [Database Setup](#database-setup)
9. [Systemd Services](#systemd-services)
10. [Nginx Reverse Proxy](#nginx-reverse-proxy)
11. [SSL/TLS with Let's Encrypt](#ssltls-with-lets-encrypt)
12. [S3 Storage Configuration](#s3-storage-configuration)
13. [Email Configuration](#email-configuration)
14. [Security Hardening](#security-hardening)
15. [Monitoring & Logging](#monitoring--logging)
16. [Backup & Recovery](#backup--recovery)
17. [Deployment Workflow](#deployment-workflow)
18. [Maintenance Tasks](#maintenance-tasks)
19. [Troubleshooting](#troubleshooting)

---

## Server Requirements

### Minimum Hardware Requirements

- **CPU**: 2 cores (4 cores recommended)
- **RAM**: 4 GB (8 GB recommended)
- **Storage**: 50 GB SSD (100 GB recommended)
- **Network**: 100 Mbps connection

### Operating System

- **Ubuntu 24.04 LTS (Noble Numbat)** - Fresh installation
- **Architecture**: x86_64 (amd64)

### Network Requirements

- **Public IP address**
- **Domain name** (e.g., epal-marketplace.com)
- **DNS A record** pointing to your server IP
- **Ports**: 80 (HTTP), 443 (HTTPS), 22 (SSH)

---

## Initial Server Setup

### Step 1: Connect to Your Server

```bash
# SSH into your server (replace with your server IP)
ssh root@your-server-ip

# Or if using a non-root user with sudo access:
ssh username@your-server-ip
```

---

### Step 2: Update System Packages

```bash
# Update package list
sudo apt update

# Upgrade all packages
sudo apt upgrade -y

# Install essential tools
sudo apt install -y curl wget git vim ufw fail2ban
```

---

### Step 3: Create Application User

```bash
# Create a dedicated user for the application
sudo adduser epal --disabled-password --gecos "EPAL Marketplace"

# Add user to sudo group (optional, for maintenance)
sudo usermod -aG sudo epal

# Set a password for the user
sudo passwd epal
```

---

### Step 4: Configure Firewall

```bash
# Enable UFW (Uncomplicated Firewall)
sudo ufw default deny incoming
sudo ufw default allow outgoing

# Allow SSH (IMPORTANT: Do this first!)
sudo ufw allow 22/tcp

# Allow HTTP and HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Enable firewall
sudo ufw enable

# Check status
sudo ufw status
```

---

### Step 5: Configure Fail2Ban (SSH Protection)

```bash
# Create local configuration
sudo cp /etc/fail2ban/jail.conf /etc/fail2ban/jail.local

# Edit configuration
sudo nano /etc/fail2ban/jail.local
```

**Add/modify these lines:**
```ini
[sshd]
enabled = true
port = 22
maxretry = 3
bantime = 3600
findtime = 600
```

**Start Fail2Ban:**
```bash
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
sudo systemctl status fail2ban
```

---

### Step 6: Set Hostname

```bash
# Set hostname
sudo hostnamectl set-hostname epal-marketplace

# Update /etc/hosts
sudo nano /etc/hosts
```

**Add this line (replace with your domain):**
```
127.0.0.1 epal-marketplace.com www.epal-marketplace.com
```

---

## Install Dependencies

### Step 7: Install PostgreSQL 16 with PostGIS

```bash
# Add PostgreSQL repository
sudo sh -c 'echo "deb http://apt.postgresql.org/pub/repos/apt $(lsb_release -cs)-pgdg main" > /etc/apt/sources.list.d/pgdg.list'

# Add repository key
wget --quiet -O - https://www.postgresql.org/media/keys/ACCC4CF8.asc | sudo apt-key add -

# Update package list
sudo apt update

# Install PostgreSQL 16 and PostGIS
sudo apt install -y postgresql-16 postgresql-16-postgis-3

# Install additional tools
sudo apt install -y postgresql-contrib-16

# Verify installation
psql --version
```

---

### Step 8: Install Redis

```bash
# Install Redis
sudo apt install -y redis-server

# Verify installation
redis-cli --version
```

---

### Step 9: Install Node.js 20 LTS

```bash
# Add NodeSource repository
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -

# Install Node.js
sudo apt install -y nodejs

# Verify installation
node --version
npm --version

# Install pnpm globally
sudo npm install -g pnpm

# Verify pnpm
pnpm --version
```

---

### Step 10: Install Nginx

```bash
# Install Nginx
sudo apt install -y nginx

# Verify installation
nginx -v

# Start and enable Nginx
sudo systemctl start nginx
sudo systemctl enable nginx
```

---

### Step 11: Install Certbot (for SSL)

```bash
# Install Certbot and Nginx plugin
sudo apt install -y certbot python3-certbot-nginx
```

---

## PostgreSQL Installation & Configuration

### Step 12: Create Database and User

```bash
# Switch to postgres user
sudo -i -u postgres

# Create database user
createuser --pwprompt epal_user
# Enter password: epal_production_password_CHANGE_THIS

# Create database
createdb -O epal_user epal_marketplace_prod

# Enable PostGIS extension
psql -d epal_marketplace_prod
```

**In PostgreSQL prompt:**
```sql
CREATE EXTENSION IF NOT EXISTS postgis;
\q
```

**Exit postgres user:**
```bash
exit
```

---

### Step 13: Configure PostgreSQL for Production

```bash
# Edit PostgreSQL configuration
sudo nano /etc/postgresql/16/main/postgresql.conf
```

**Find and modify these settings:**
```ini
# Connection Settings
listen_addresses = 'localhost'
max_connections = 100

# Memory Settings (adjust based on your RAM)
shared_buffers = 1GB
effective_cache_size = 3GB
maintenance_work_mem = 256MB
work_mem = 10MB

# Write Ahead Log
wal_buffers = 16MB
checkpoint_completion_target = 0.9

# Performance
random_page_cost = 1.1
effective_io_concurrency = 200
```

**Edit access control:**
```bash
sudo nano /etc/postgresql/16/main/pg_hba.conf
```

**Add this line (below the existing local entries):**
```
local   epal_marketplace_prod   epal_user                  scram-sha-256
```

**Restart PostgreSQL:**
```bash
sudo systemctl restart postgresql
sudo systemctl status postgresql
```

**Test connection:**
```bash
psql -U epal_user -d epal_marketplace_prod -h localhost
# Enter the password you set earlier
# Type \q to exit
```

---

## Redis Installation & Configuration

### Step 14: Configure Redis for Production

```bash
# Edit Redis configuration
sudo nano /etc/redis/redis.conf
```

**Find and modify these settings:**
```ini
# Bind to localhost only
bind 127.0.0.1 ::1

# Set a password (CHANGE THIS!)
requirepass your_redis_password_CHANGE_THIS

# Memory settings
maxmemory 512mb
maxmemory-policy allkeys-lru

# Persistence
save 900 1
save 300 10
save 60 10000

# Append-only file
appendonly yes
appendfsync everysec
```

**Restart Redis:**
```bash
sudo systemctl restart redis-server
sudo systemctl enable redis-server
sudo systemctl status redis-server
```

**Test Redis:**
```bash
redis-cli
# Inside redis-cli:
AUTH your_redis_password_CHANGE_THIS
PING
# Should return: PONG
exit
```

---

## Node.js & Application Setup

### Step 15: Clone and Setup Application

```bash
# Switch to application user
sudo su - epal

# Create application directory
mkdir -p /home/epal/apps
cd /home/epal/apps

# Clone repository (replace with your actual repository)
git clone https://github.com/mcdnew/pallet-project.git epal-marketplace
cd epal-marketplace

# Checkout main branch
git checkout main

# Install dependencies
pnpm install --prod

# Build the application
pnpm build
```

---

## Environment Configuration

### Step 16: Create Production Environment File

```bash
# Create production .env file
nano /home/epal/apps/epal-marketplace/.env.production
```

**Add this content (REPLACE ALL PLACEHOLDERS):**
```bash
# ============================================
# EPAL MARKETPLACE - PRODUCTION CONFIGURATION
# ============================================

# Environment
NODE_ENV=production

# Application
NEXT_PUBLIC_APP_URL=https://epal-marketplace.com

# Database
DATABASE_URL=postgresql://epal_user:epal_production_password_CHANGE_THIS@localhost:5432/epal_marketplace_prod?schema=public

# Redis
REDIS_URL=redis://:your_redis_password_CHANGE_THIS@localhost:6379

# NextAuth
NEXTAUTH_URL=https://epal-marketplace.com
NEXTAUTH_SECRET=GENERATE_A_RANDOM_32_CHAR_STRING_HERE

# Invite Codes
INVITE_SALT=GENERATE_ANOTHER_RANDOM_STRING_HERE

# S3 Storage (MinIO or AWS S3)
# For AWS S3:
MINIO_ENDPOINT=s3.amazonaws.com
MINIO_PORT=443
MINIO_ACCESS_KEY=YOUR_AWS_ACCESS_KEY
MINIO_SECRET_KEY=YOUR_AWS_SECRET_KEY
MINIO_BUCKET=epal-marketplace-photos
MINIO_USE_SSL=true

# For MinIO (if self-hosting):
# MINIO_ENDPOINT=storage.epal-marketplace.com
# MINIO_PORT=9000
# MINIO_ACCESS_KEY=YOUR_MINIO_ACCESS_KEY
# MINIO_SECRET_KEY=YOUR_MINIO_SECRET_KEY
# MINIO_BUCKET=epal-photos
# MINIO_USE_SSL=true

# Email (SMTP)
EMAIL_HOST=smtp.sendgrid.net
EMAIL_PORT=587
EMAIL_USER=apikey
EMAIL_PASS=YOUR_SENDGRID_API_KEY
EMAIL_FROM=noreply@epal-marketplace.com

# OR for AWS SES:
# EMAIL_HOST=email-smtp.eu-west-1.amazonaws.com
# EMAIL_PORT=587
# EMAIL_USER=YOUR_SES_SMTP_USERNAME
# EMAIL_PASS=YOUR_SES_SMTP_PASSWORD
# EMAIL_FROM=noreply@epal-marketplace.com

# Map Tiles
MAP_TILES_URL=https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png

# Rate Limiting
RATE_LIMIT_MAX_REQUESTS=100
RATE_LIMIT_WINDOW_MS=60000

# Geo Privacy
GEO_FUZZ_KM=7

# Data Retention
LICENSE_DOC_RETENTION_MONTHS=24

# Freight Partners (comma-separated emails)
FREIGHT_PARTNERS=freight-partner1@example.com,freight-partner2@example.com

# Logging
LOG_LEVEL=info
```

**Generate secure secrets:**
```bash
# Generate NEXTAUTH_SECRET (32 characters)
openssl rand -base64 32

# Generate INVITE_SALT (32 characters)
openssl rand -base64 32
```

**Copy secrets to .env.production**

**Create symlink for Next.js:**
```bash
ln -sf /home/epal/apps/epal-marketplace/.env.production /home/epal/apps/epal-marketplace/.env
```

---

## Database Setup

### Step 17: Run Migrations and Seed Data

```bash
# Make sure you're in the app directory as epal user
cd /home/epal/apps/epal-marketplace

# Generate Prisma client
pnpm db:generate

# Run migrations
pnpm db:migrate:prod

# Seed initial data (optional for production)
pnpm db:seed
```

---

## Systemd Services

### Step 18: Create Systemd Service for Next.js App

**Exit epal user (back to sudo user):**
```bash
exit
```

**Create service file:**
```bash
sudo nano /etc/systemd/system/epal-app.service
```

**Add this content:**
```ini
[Unit]
Description=EPAL Marketplace Next.js Application
After=network.target postgresql.service redis-server.service
Wants=postgresql.service redis-server.service

[Service]
Type=simple
User=epal
Group=epal
WorkingDirectory=/home/epal/apps/epal-marketplace
EnvironmentFile=/home/epal/apps/epal-marketplace/.env.production

# Start the Next.js production server
ExecStart=/usr/bin/pnpm start

# Restart policy
Restart=always
RestartSec=10

# Resource limits
LimitNOFILE=65536

# Logging
StandardOutput=journal
StandardError=journal
SyslogIdentifier=epal-app

[Install]
WantedBy=multi-user.target
```

---

### Step 19: Create Systemd Service for Workers

```bash
sudo nano /etc/systemd/system/epal-workers.service
```

**Add this content:**
```ini
[Unit]
Description=EPAL Marketplace Background Workers
After=network.target postgresql.service redis-server.service
Wants=postgresql.service redis-server.service

[Service]
Type=simple
User=epal
Group=epal
WorkingDirectory=/home/epal/apps/epal-marketplace
EnvironmentFile=/home/epal/apps/epal-marketplace/.env.production

# Start the workers
ExecStart=/usr/bin/node /home/epal/apps/epal-marketplace/src/server/workers/queue.js

# Restart policy
Restart=always
RestartSec=10

# Resource limits
LimitNOFILE=65536

# Logging
StandardOutput=journal
StandardError=journal
SyslogIdentifier=epal-workers

[Install]
WantedBy=multi-user.target
```

---

### Step 20: Enable and Start Services

```bash
# Reload systemd
sudo systemctl daemon-reload

# Enable services to start on boot
sudo systemctl enable epal-app
sudo systemctl enable epal-workers

# Start services
sudo systemctl start epal-app
sudo systemctl start epal-workers

# Check status
sudo systemctl status epal-app
sudo systemctl status epal-workers

# View logs
sudo journalctl -u epal-app -f
sudo journalctl -u epal-workers -f
```

---

## Nginx Reverse Proxy

### Step 21: Configure Nginx

```bash
# Remove default configuration
sudo rm /etc/nginx/sites-enabled/default

# Create new configuration
sudo nano /etc/nginx/sites-available/epal-marketplace
```

**Add this content (REPLACE epal-marketplace.com with your domain):**
```nginx
# Rate limiting
limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;
limit_req_zone $binary_remote_addr zone=general_limit:10m rate=30r/s;

# Upstream
upstream epal_app {
    server 127.0.0.1:3000;
    keepalive 64;
}

# HTTP Server (redirect to HTTPS)
server {
    listen 80;
    listen [::]:80;
    server_name epal-marketplace.com www.epal-marketplace.com;

    # Allow Let's Encrypt verification
    location ^~ /.well-known/acme-challenge/ {
        root /var/www/html;
    }

    # Redirect all other traffic to HTTPS
    location / {
        return 301 https://$server_name$request_uri;
    }
}

# HTTPS Server
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name epal-marketplace.com www.epal-marketplace.com;

    # SSL certificates (will be added by Certbot)
    # ssl_certificate /etc/letsencrypt/live/epal-marketplace.com/fullchain.pem;
    # ssl_certificate_key /etc/letsencrypt/live/epal-marketplace.com/privkey.pem;

    # SSL configuration
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_prefer_server_ciphers on;
    ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384;
    ssl_session_timeout 10m;
    ssl_session_cache shared:SSL:10m;
    ssl_session_tickets off;

    # Security headers
    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    # Logging
    access_log /var/log/nginx/epal-marketplace-access.log;
    error_log /var/log/nginx/epal-marketplace-error.log warn;

    # Max body size (for photo uploads)
    client_max_body_size 10M;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/xml text/javascript application/x-javascript application/xml+rss application/json;

    # Static files cache
    location /_next/static/ {
        proxy_pass http://epal_app;
        proxy_cache_valid 200 60m;
        proxy_cache_bypass $http_cache_control;
        add_header Cache-Control "public, max-age=31536000, immutable";
    }

    # API routes with rate limiting
    location /api/ {
        limit_req zone=api_limit burst=20 nodelay;
        limit_req_status 429;

        proxy_pass http://epal_app;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # All other routes
    location / {
        limit_req zone=general_limit burst=50 nodelay;

        proxy_pass http://epal_app;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Health check endpoint
    location /health {
        access_log off;
        proxy_pass http://epal_app;
    }
}
```

**Enable the site:**
```bash
sudo ln -s /etc/nginx/sites-available/epal-marketplace /etc/nginx/sites-enabled/

# Test Nginx configuration
sudo nginx -t

# Reload Nginx
sudo systemctl reload nginx
```

---

## SSL/TLS with Let's Encrypt

### Step 22: Obtain SSL Certificate

**Make sure your domain points to your server IP first!**

```bash
# Obtain certificate (REPLACE with your email and domain)
sudo certbot --nginx -d epal-marketplace.com -d www.epal-marketplace.com \
    --email your-email@example.com \
    --agree-tos \
    --no-eff-email

# Test automatic renewal
sudo certbot renew --dry-run

# Check certificate status
sudo certbot certificates
```

**Certbot will automatically:**
- Obtain the certificate
- Update the Nginx configuration
- Set up automatic renewal

**Verify HTTPS:**
```bash
# Visit your site
curl -I https://epal-marketplace.com
```

---

## S3 Storage Configuration

### Option 1: Using AWS S3

**Step 23a: Create S3 Bucket**

1. Log into AWS Console
2. Go to S3
3. Create bucket: `epal-marketplace-photos`
4. **Block public access**: Keep all blocks enabled
5. **Enable versioning** (optional but recommended)
6. **Create IAM user** with S3 access
7. **Generate access keys**
8. Add keys to `.env.production`

---

### Option 2: Self-Hosted MinIO

**Step 23b: Install MinIO**

```bash
# Download MinIO
wget https://dl.min.io/server/minio/release/linux-amd64/minio
sudo chmod +x minio
sudo mv minio /usr/local/bin/

# Create MinIO user
sudo useradd -r minio-user -s /sbin/nologin

# Create data directory
sudo mkdir -p /mnt/minio-data
sudo chown minio-user:minio-user /mnt/minio-data

# Create systemd service
sudo nano /etc/systemd/system/minio.service
```

**Add this content:**
```ini
[Unit]
Description=MinIO Object Storage
After=network.target

[Service]
Type=simple
User=minio-user
Group=minio-user
ExecStart=/usr/local/bin/minio server /mnt/minio-data --console-address ":9001" --address ":9000"
Restart=always
RestartSec=10

Environment="MINIO_ROOT_USER=admin"
Environment="MINIO_ROOT_PASSWORD=CHANGE_THIS_STRONG_PASSWORD"

[Install]
WantedBy=multi-user.target
```

**Start MinIO:**
```bash
sudo systemctl daemon-reload
sudo systemctl enable minio
sudo systemctl start minio
sudo systemctl status minio
```

**Configure Nginx for MinIO:**
```bash
sudo nano /etc/nginx/sites-available/minio
```

**Add:**
```nginx
server {
    listen 80;
    server_name storage.epal-marketplace.com;

    location / {
        proxy_pass http://localhost:9000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        client_max_body_size 100M;
    }
}
```

**Enable and get SSL:**
```bash
sudo ln -s /etc/nginx/sites-available/minio /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
sudo certbot --nginx -d storage.epal-marketplace.com
```

---

## Email Configuration

### Step 24: Configure SMTP (SendGrid Example)

**Sign up for SendGrid:**
1. Go to https://sendgrid.com
2. Create account
3. Generate API Key
4. Add to `.env.production`:

```bash
EMAIL_HOST=smtp.sendgrid.net
EMAIL_PORT=587
EMAIL_USER=apikey
EMAIL_PASS=YOUR_SENDGRID_API_KEY
EMAIL_FROM=noreply@epal-marketplace.com
```

**Verify domain in SendGrid:**
1. Add domain verification records to DNS
2. Wait for verification
3. Test email:

```bash
# Test from application
sudo su - epal
cd /home/epal/apps/epal-marketplace
node -e "require('./src/lib/email').sendMagicLinkEmail('test@example.com', 'test-token')"
```

---

## Security Hardening

### Step 25: Additional Security Measures

**Install and configure ModSecurity (WAF):**
```bash
sudo apt install -y libapache2-mod-security2
sudo cp /etc/modsecurity/modsecurity.conf-recommended /etc/modsecurity/modsecurity.conf
sudo nano /etc/modsecurity/modsecurity.conf
# Change: SecRuleEngine DetectionOnly to SecRuleEngine On
```

**Set up automatic security updates:**
```bash
sudo apt install -y unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades
```

**Harden SSH:**
```bash
sudo nano /etc/ssh/sshd_config
```

**Modify these lines:**
```
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes
X11Forwarding no
MaxAuthTries 3
```

**Restart SSH:**
```bash
sudo systemctl restart sshd
```

**Set up file integrity monitoring:**
```bash
sudo apt install -y aide
sudo aideinit
sudo cp /var/lib/aide/aide.db.new /var/lib/aide/aide.db
```

---

## Monitoring & Logging

### Step 26: Set Up Monitoring

**Install monitoring tools:**
```bash
sudo apt install -y prometheus node-exporter prometheus-postgres-exporter
```

**Configure Prometheus:**
```bash
sudo nano /etc/prometheus/prometheus.yml
```

**Add scrape configs:**
```yaml
scrape_configs:
  - job_name: 'node'
    static_configs:
      - targets: ['localhost:9100']

  - job_name: 'postgres'
    static_configs:
      - targets: ['localhost:9187']

  - job_name: 'epal-app'
    static_configs:
      - targets: ['localhost:3000']
    metrics_path: '/api/metrics'
```

**Start Prometheus:**
```bash
sudo systemctl enable prometheus
sudo systemctl start prometheus
```

---

### Step 27: Configure Log Rotation

```bash
sudo nano /etc/logrotate.d/epal-marketplace
```

**Add:**
```
/var/log/nginx/epal-marketplace-*.log {
    daily
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 www-data adm
    sharedscripts
    postrotate
        [ -f /var/run/nginx.pid ] && kill -USR1 `cat /var/run/nginx.pid`
    endscript
}
```

**View application logs:**
```bash
# Real-time logs
sudo journalctl -u epal-app -f
sudo journalctl -u epal-workers -f

# Last 100 lines
sudo journalctl -u epal-app -n 100

# Logs from last hour
sudo journalctl -u epal-app --since "1 hour ago"

# Export logs to file
sudo journalctl -u epal-app --since today > /tmp/app-logs.txt
```

---

## Backup & Recovery

### Step 28: Set Up Automated Backups

**Create backup script:**
```bash
sudo mkdir -p /home/epal/backups
sudo nano /home/epal/backups/backup.sh
```

**Add this content:**
```bash
#!/bin/bash

# Configuration
BACKUP_DIR="/home/epal/backups"
DATE=$(date +%Y%m%d_%H%M%S)
DB_NAME="epal_marketplace_prod"
DB_USER="epal_user"
RETENTION_DAYS=30

# Create backup directory
mkdir -p ${BACKUP_DIR}/${DATE}

# Backup database
echo "Backing up database..."
PGPASSWORD=epal_production_password_CHANGE_THIS pg_dump \
    -U ${DB_USER} \
    -h localhost \
    -F c \
    -b \
    -v \
    -f ${BACKUP_DIR}/${DATE}/${DB_NAME}.dump \
    ${DB_NAME}

# Backup uploaded files (if using local MinIO)
if [ -d "/mnt/minio-data" ]; then
    echo "Backing up files..."
    tar -czf ${BACKUP_DIR}/${DATE}/minio-data.tar.gz /mnt/minio-data
fi

# Backup application
echo "Backing up application..."
tar -czf ${BACKUP_DIR}/${DATE}/app.tar.gz \
    -C /home/epal/apps \
    --exclude=node_modules \
    --exclude=.next \
    epal-marketplace

# Backup .env file
cp /home/epal/apps/epal-marketplace/.env.production ${BACKUP_DIR}/${DATE}/

# Create backup metadata
echo "Backup created: ${DATE}" > ${BACKUP_DIR}/${DATE}/backup.info
echo "Database: ${DB_NAME}" >> ${BACKUP_DIR}/${DATE}/backup.info
echo "Date: $(date)" >> ${BACKUP_DIR}/${DATE}/backup.info

# Remove old backups
echo "Cleaning up old backups..."
find ${BACKUP_DIR} -type d -mtime +${RETENTION_DAYS} -exec rm -rf {} +

# Compress the backup
cd ${BACKUP_DIR}
tar -czf ${DATE}.tar.gz ${DATE}
rm -rf ${DATE}

echo "Backup complete: ${BACKUP_DIR}/${DATE}.tar.gz"

# Optional: Upload to S3
# aws s3 cp ${BACKUP_DIR}/${DATE}.tar.gz s3://your-backup-bucket/epal-marketplace/
```

**Make executable:**
```bash
sudo chmod +x /home/epal/backups/backup.sh
sudo chown epal:epal /home/epal/backups/backup.sh
```

**Set up cron job:**
```bash
sudo crontab -e -u epal
```

**Add daily backup at 2 AM:**
```
0 2 * * * /home/epal/backups/backup.sh >> /var/log/epal-backup.log 2>&1
```

---

### Step 29: Test Backup Restoration

**Restore database:**
```bash
# Stop application
sudo systemctl stop epal-app epal-workers

# Restore database
PGPASSWORD=epal_production_password_CHANGE_THIS pg_restore \
    -U epal_user \
    -h localhost \
    -d epal_marketplace_prod \
    -c \
    /home/epal/backups/BACKUP_DATE/epal_marketplace_prod.dump

# Start application
sudo systemctl start epal-app epal-workers
```

---

## Deployment Workflow

### Step 30: Deploy Updates

**Create deployment script:**
```bash
sudo nano /home/epal/deploy.sh
```

**Add:**
```bash
#!/bin/bash

set -e

echo "Starting deployment..."

# Switch to epal user
cd /home/epal/apps/epal-marketplace

# Pull latest code
echo "Pulling latest code..."
sudo -u epal git pull origin main

# Install dependencies
echo "Installing dependencies..."
sudo -u epal pnpm install --prod

# Build application
echo "Building application..."
sudo -u epal pnpm build

# Run migrations
echo "Running database migrations..."
sudo -u epal pnpm db:migrate:prod

# Restart services
echo "Restarting services..."
sudo systemctl restart epal-app
sudo systemctl restart epal-workers

# Wait for services to start
sleep 5

# Check status
echo "Checking service status..."
sudo systemctl status epal-app --no-pager
sudo systemctl status epal-workers --no-pager

echo "Deployment complete!"
echo "Check logs with: sudo journalctl -u epal-app -f"
```

**Make executable:**
```bash
sudo chmod +x /home/epal/deploy.sh
```

**To deploy updates:**
```bash
sudo /home/epal/deploy.sh
```

---

## Maintenance Tasks

### Regular Maintenance

**Weekly Tasks:**
```bash
# Check service status
sudo systemctl status epal-app epal-workers nginx postgresql redis-server

# Check disk usage
df -h

# Check memory usage
free -h

# Check failed systemd services
sudo systemctl --failed

# Check logs for errors
sudo journalctl -p 3 -xb

# Update packages
sudo apt update && sudo apt upgrade -y
```

**Monthly Tasks:**
```bash
# Vacuum database
sudo -u postgres psql -d epal_marketplace_prod -c "VACUUM ANALYZE;"

# Check database size
sudo -u postgres psql -d epal_marketplace_prod -c "SELECT pg_size_pretty(pg_database_size('epal_marketplace_prod'));"

# Review backup retention
ls -lh /home/epal/backups/

# Check SSL certificate expiry
sudo certbot certificates

# Review firewall logs
sudo grep -i "UFW BLOCK" /var/log/syslog | tail -20
```

---

## Troubleshooting

### Problem: Application won't start

```bash
# Check service status
sudo systemctl status epal-app

# Check logs
sudo journalctl -u epal-app -n 100

# Common issues:
# 1. Database connection failed
#    - Check PostgreSQL is running: sudo systemctl status postgresql
#    - Verify credentials in .env.production
#    - Test connection: psql -U epal_user -d epal_marketplace_prod -h localhost

# 2. Port already in use
#    - Check what's using port 3000: sudo lsof -i :3000
#    - Kill the process or change port

# 3. Permission denied
#    - Check file ownership: ls -la /home/epal/apps/epal-marketplace
#    - Fix ownership: sudo chown -R epal:epal /home/epal/apps/epal-marketplace
```

---

### Problem: 502 Bad Gateway

```bash
# Check if application is running
sudo systemctl status epal-app

# Check application logs
sudo journalctl -u epal-app -n 50

# Check Nginx logs
sudo tail -f /var/log/nginx/epal-marketplace-error.log

# Test if app responds locally
curl http://localhost:3000

# Restart services
sudo systemctl restart epal-app
sudo systemctl restart nginx
```

---

### Problem: Database connection pool exhausted

```bash
# Check current connections
sudo -u postgres psql -d epal_marketplace_prod -c "SELECT count(*) FROM pg_stat_activity WHERE datname='epal_marketplace_prod';"

# Kill idle connections
sudo -u postgres psql -d epal_marketplace_prod -c "SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE datname='epal_marketplace_prod' AND state='idle' AND state_change < current_timestamp - INTERVAL '10 minutes';"

# Increase max_connections in postgresql.conf
sudo nano /etc/postgresql/16/main/postgresql.conf
# Increase max_connections = 200
sudo systemctl restart postgresql
```

---

### Problem: High memory usage

```bash
# Check memory usage
free -h
htop

# Check which service is using memory
sudo systemctl status

# Restart services
sudo systemctl restart epal-app epal-workers

# Add swap if needed
sudo fallocate -l 4G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

---

### Problem: SSL certificate renewal fails

```bash
# Check certificate status
sudo certbot certificates

# Try manual renewal
sudo certbot renew --dry-run

# Force renewal
sudo certbot renew --force-renewal

# Check Nginx configuration
sudo nginx -t

# Make sure port 80 is open
sudo ufw status | grep 80
```

---

## Performance Optimization

### Optimize PostgreSQL

```bash
# Install pgtune (online tool: https://pgtune.leopard.in.ua/)
# Or manually edit postgresql.conf

sudo nano /etc/postgresql/16/main/postgresql.conf
```

**For 8GB RAM server:**
```ini
shared_buffers = 2GB
effective_cache_size = 6GB
maintenance_work_mem = 512MB
checkpoint_completion_target = 0.9
wal_buffers = 16MB
default_statistics_target = 100
random_page_cost = 1.1
effective_io_concurrency = 200
work_mem = 5242kB
min_wal_size = 1GB
max_wal_size = 4GB
```

---

### Enable Redis Persistence

```bash
sudo nano /etc/redis/redis.conf
```

**Add/modify:**
```ini
save 900 1
save 300 10
save 60 10000
appendonly yes
appendfsync everysec
```

---

## Security Checklist

- [ ] Firewall (UFW) enabled and configured
- [ ] Fail2Ban running and configured
- [ ] SSH hardened (no root login, key-based auth only)
- [ ] SSL/TLS certificates installed and auto-renewal working
- [ ] PostgreSQL only accessible from localhost
- [ ] Redis password protected
- [ ] Environment variables secured (not in git)
- [ ] File permissions correct (epal user owns app files)
- [ ] Regular backups configured and tested
- [ ] Security updates automatic
- [ ] Application rate limiting enabled
- [ ] CORS properly configured
- [ ] Nginx security headers set
- [ ] Database backups encrypted (if stored remotely)
- [ ] Audit logging enabled

---

## Production Checklist

Before going live:

- [ ] Domain DNS configured correctly
- [ ] SSL certificate obtained and working
- [ ] Database migrations run
- [ ] Seed data removed (if not needed in production)
- [ ] Admin accounts created
- [ ] Invite codes generated
- [ ] SMTP/email tested
- [ ] S3/MinIO configured and tested
- [ ] Photo uploads working
- [ ] Magic link emails sending
- [ ] All environment variables set correctly
- [ ] Application services running and enabled
- [ ] Nginx reverse proxy working
- [ ] Backups configured and tested
- [ ] Monitoring set up
- [ ] Log rotation configured
- [ ] Performance tested
- [ ] Security scan performed
- [ ] Documentation updated

---

## Support & Resources

### Useful Commands

```bash
# View all logs
sudo journalctl -xe

# Follow application logs
sudo journalctl -u epal-app -f

# Check all services
sudo systemctl status epal-app epal-workers nginx postgresql redis-server

# Restart all services
sudo systemctl restart epal-app epal-workers nginx

# Check open ports
sudo ss -tulpn

# Check disk usage
df -h

# Check memory
free -h

# Check CPU
top
htop

# Test database connection
psql -U epal_user -d epal_marketplace_prod -h localhost

# Test Redis connection
redis-cli -a your_redis_password_CHANGE_THIS ping

# Test application endpoint
curl http://localhost:3000/api/metrics
```

---

## Scaling Considerations

### When to Scale

Monitor these metrics:
- CPU usage > 80% consistently
- Memory usage > 85%
- Database connections > 80% of max
- Response times > 1 second
- Error rates > 1%

### Horizontal Scaling

**Add multiple application servers:**
1. Set up load balancer (HAProxy or AWS ALB)
2. Deploy application on multiple servers
3. Use shared Redis and PostgreSQL
4. Configure session persistence

**Database scaling:**
1. Set up read replicas
2. Use connection pooling (PgBouncer)
3. Consider managed database (AWS RDS)

---

**Congratulations! Your EPAL Marketplace is now running in production!** 🎉

---

*Last Updated: October 2024*
*Version: 1.0.0*
