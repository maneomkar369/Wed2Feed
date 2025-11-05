# Wed2Feed Deployment Guide

## Overview

This guide covers deploying Wed2Feed to production environments. The application is optimized for Vercel deployment but can also run on other platforms.

## Prerequisites

- Node.js 18+ installed
- MySQL 8.0+ database
- Git repository
- Domain name (optional)

## Environment Setup

### 1. Database Configuration

#### Option A: PlanetScale (Recommended for Vercel)
1. Create a PlanetScale account at [planetscale.com](https://planetscale.com)
2. Create a new database named `wed2feed`
3. Get your connection string from the dashboard

#### Option B: AWS RDS MySQL
1. Create an RDS MySQL instance
2. Configure security groups for application access
3. Note the connection endpoint

#### Option C: Self-hosted MySQL
1. Set up MySQL server
2. Create database and user
3. Configure backups and monitoring

### 2. Environment Variables

Create production environment variables:

```env
# Database
DATABASE_URL="mysql://username:password@host:port/database"

# NextAuth.js
NEXTAUTH_SECRET="your-32-character-random-secret"
NEXTAUTH_URL="https://yourdomain.com"

# Optional: Analytics
NEXT_PUBLIC_ANALYTICS_ID="your-analytics-id"

# Optional: Email (for notifications)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"
```

## Deployment Options

### Option 1: Vercel (Recommended)

#### Automatic Deployment
1. **Connect Repository**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository

2. **Configure Project**
   - Framework Preset: Next.js
   - Root Directory: `./` (leave default)
   - Build Command: `npm run build`
   - Output Directory: `.next` (automatic)

3. **Environment Variables**
   - Add all required environment variables
   - Mark sensitive ones as "Secret"

4. **Database Connection**
   - Ensure DATABASE_URL points to production database
   - Test connection before deploying

5. **Deploy**
   - Click "Deploy"
   - Vercel will build and deploy automatically

#### Custom Domain (Optional)
1. Go to Project Settings → Domains
2. Add your custom domain
3. Configure DNS records as instructed
4. Update NEXTAUTH_URL environment variable

### Option 2: Docker Deployment

#### Dockerfile
```dockerfile
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY prisma ./prisma/

# Install dependencies
RUN npm ci

# Copy source code
COPY . .

# Generate Prisma client
RUN npx prisma generate

# Build application
RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]
```

#### Docker Compose
```yaml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=mysql://user:pass@db:3306/wed2feed
      - NEXTAUTH_SECRET=your-secret
      - NEXTAUTH_URL=http://localhost:3000
    depends_on:
      - db

  db:
    image: mysql:8.0
    environment:
      - MYSQL_ROOT_PASSWORD=rootpassword
      - MYSQL_DATABASE=wed2feed
      - MYSQL_USER=wed2feed
      - MYSQL_PASSWORD=password
    volumes:
      - mysql_data:/var/lib/mysql
    ports:
      - "3306:3306"

volumes:
  mysql_data:
```

#### Deployment Commands
```bash
# Build and run
docker-compose up -d

# Run database migrations
docker-compose exec app npx prisma db push

# Seed database (optional)
docker-compose exec app node seed.js
```

### Option 3: Traditional Server

#### Server Requirements
- Ubuntu 20.04+ or CentOS 8+
- 2GB RAM minimum, 4GB recommended
- 20GB storage minimum
- Node.js 18+ installed

#### Installation Steps
```bash
# Clone repository
git clone <your-repo-url>
cd wed2feed

# Install dependencies
npm install

# Setup environment
cp .env.example .env.local
# Edit .env.local with production values

# Database setup
npx prisma generate
npx prisma db push

# Seed database (optional)
node seed.js

# Build application
npm run build

# Start production server
npm start
```

#### Process Manager (PM2)
```bash
# Install PM2 globally
npm install -g pm2

# Start application
pm2 start npm --name "wed2feed" -- start

# Save PM2 configuration
pm2 save
pm2 startup

# View logs
pm2 logs wed2feed

# Monitor
pm2 monit
```

## Database Migration

### Production Database Setup
```bash
# Connect to production database
npx prisma db push

# Verify schema
npx prisma studio

# Seed initial data (optional)
node seed.js
```

### Backup Strategy
```bash
# Create backup script
mysqldump -u username -p database_name > backup.sql

# Restore from backup
mysql -u username -p database_name < backup.sql
```

## Performance Optimization

### Next.js Optimizations
- **Static Generation**: Pages are statically generated where possible
- **Image Optimization**: Automatic image optimization enabled
- **Code Splitting**: Automatic route-based code splitting

### Database Optimizations
- **Indexes**: Prisma schema includes optimized indexes
- **Connection Pooling**: Configure connection limits based on server capacity
- **Query Optimization**: Use Prisma's query optimization features

### CDN Configuration
- **Static Assets**: Served via Vercel's global CDN
- **Image CDN**: Automatic image optimization and delivery

## Monitoring & Maintenance

### Health Checks
```javascript
// Add to /api/health
export async function GET() {
  try {
    // Check database connection
    await prisma.$queryRaw`SELECT 1`;

    return Response.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime()
    });
  } catch (error) {
    return Response.json({
      status: 'unhealthy',
      error: error.message
    }, { status: 500 });
  }
}
```

### Logging
- **Application Logs**: Available in Vercel dashboard
- **Database Logs**: Monitor MySQL slow query log
- **Error Tracking**: Implement error monitoring (Sentry, LogRocket)

### Backup Schedule
```bash
# Daily backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
mysqldump -u user -p password database > backup_$DATE.sql

# Keep only last 7 days
find . -name "backup_*.sql" -mtime +7 -delete
```

## Security Checklist

### Pre-deployment
- [ ] Environment variables configured
- [ ] Database credentials secured
- [ ] NEXTAUTH_SECRET is random 32+ characters
- [ ] HTTPS enabled
- [ ] Database backups configured

### Post-deployment
- [ ] Test all user flows
- [ ] Verify email notifications
- [ ] Check mobile responsiveness
- [ ] Monitor error logs
- [ ] Set up monitoring alerts

## Troubleshooting

### Common Issues

#### Database Connection Failed
```bash
# Test connection
mysql -h host -u user -p database

# Check environment variables
echo $DATABASE_URL

# Verify Prisma client
npx prisma generate
```

#### Build Failures
```bash
# Clear cache
rm -rf .next node_modules/.cache

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Check TypeScript errors
npm run build
```

#### Runtime Errors
```bash
# Check application logs
pm2 logs wed2feed

# Debug mode
NODE_ENV=development npm run dev
```

## Scaling Considerations

### Horizontal Scaling
- **Stateless Design**: Application can be scaled horizontally
- **Session Storage**: Consider Redis for session storage at scale
- **File Storage**: Use cloud storage (AWS S3, Cloudinary) for uploaded images

### Database Scaling
- **Read Replicas**: Implement read replicas for high traffic
- **Connection Pooling**: Configure appropriate connection limits
- **Query Optimization**: Monitor and optimize slow queries

## Support

For deployment issues:
1. Check the troubleshooting section above
2. Review Vercel deployment logs
3. Check database connectivity
4. Verify environment variables
5. Create an issue in the repository

---

**Deployment successful!** Your Wed2Feed instance is now live and ready to reduce food waste. 🍽️✨