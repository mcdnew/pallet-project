# EPAL Marketplace MVP

B2B marketplace for **EPAL EUR-1 (1200×800) pallets** in the EU, optimized for compliance, trust, and local logistics.

## Features

- ✅ Invite-only authentication with magic links
- ✅ Verified EPAL-licensed sellers
- ✅ Quality grading system (A/B/C)
- ✅ ISPM-15 compliance tracking
- ✅ Geo-enabled search (postcode + radius)
- ✅ Photo verification with compliance flags
- ✅ Inquiry system with email notifications
- ✅ Freight request management
- ✅ Admin moderation dashboard
- ✅ Full audit logging

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Next.js API Routes, Prisma ORM, PostgreSQL + PostGIS
- **Cache/Queue**: Redis, BullMQ
- **Storage**: MinIO (S3-compatible)
- **Email**: SMTP (Mailhog for dev)
- **Auth**: NextAuth with magic links

## Quick Start

### Prerequisites

- Node.js 18+ and pnpm 8+
- Docker and Docker Compose

### 1. Clone and Install

```bash
git clone <repo-url>
cd epal-marketplace
pnpm install
```

### 2. Environment Setup

```bash
cp .env.example .env
# Edit .env with your configuration if needed
```

### 3. Start Infrastructure

```bash
docker compose up -d
```

This starts:
- PostgreSQL (with PostGIS) on port 5432
- Redis on port 6379
- MinIO on ports 9000 (API) and 9001 (Console)
- Mailhog on ports 1025 (SMTP) and 8025 (Web UI)

### 4. Database Setup

```bash
# Generate Prisma client
pnpm db:generate

# Run migrations
pnpm db:migrate

# Seed database
pnpm db:seed
```

### 5. Start Development Server

```bash
# Terminal 1: Next.js dev server
pnpm dev

# Terminal 2: BullMQ workers
pnpm worker:dev
```

The application will be available at http://localhost:3000

### 6. Access Services

- **App**: http://localhost:3000
- **Mailhog UI**: http://localhost:8025 (view magic link emails)
- **MinIO Console**: http://localhost:9001 (login: minioadmin/minioadmin)
- **Prisma Studio**: `pnpm db:studio` (database GUI)

## Seed Data

The seed script creates:

- **1 admin account**: Use invite code `ADMIN2024`
- **5 seller accounts**: Use invite code `SELLER2024`
- **3 buyer accounts**: Use invite code `BUYER2024`
- **15 listings** across Germany, Poland, Netherlands
- **Sample postcodes** for DE/PL/NL
- **Compliance flags** for demo moderation

### Test Accounts

After seeding, you can sign in with any of these emails (magic link sent to Mailhog):

- `admin@epal-marketplace.local` (admin)
- `hans@deutsche-paletten.de` (seller, DE)
- `piotr@europallets.pl` (seller, PL)
- `peter@amsterdam-logistics.nl` (buyer, NL)

## Key Workflows

### 1. Signup via Invite Code

1. Go to `/invite`
2. Enter invite code (`SELLER2024` or `BUYER2024`)
3. Fill in your details
4. Account is created with appropriate role

### 2. Sign In

1. Go to `/login`
2. Enter your email
3. Check Mailhog (http://localhost:8025) for magic link
4. Click the link to sign in

### 3. Create a Listing (Seller)

1. Navigate to `/listings/new`
2. Fill in pallet details (grade, condition, ISPM-15, quantity, price)
3. Add photos for required angles:
   - Left EPAL oval stamp
   - Right EUR oval stamp
   - Center block (producer code)
   - Top deck view
   - Bundle marking (if ISPM-15)
4. Submit listing
5. Compliance worker evaluates and flags issues

### 4. Browse & Search (Buyer)

1. Go to `/browse`
2. Filter by:
   - Country (DE/PL/NL)
   - Postcode + radius
   - Grade (A/B/C)
   - Condition (new/repaired/used)
   - ISPM-15 treatment
3. View listing details
4. Send inquiry

### 5. Moderation (Admin)

1. Navigate to `/admin/moderation`
2. Review compliance flags by severity
3. Approve or reject listings
4. Resolve flags

## API Endpoints

### Authentication
- `POST /api/auth/magic-link` - Send magic link
- `POST /api/invites/redeem` - Redeem invite code

### Company
- `GET /api/company` - Get current company
- `PUT /api/company` - Update company

### Listings
- `GET /api/listings` - Get user's listings
- `POST /api/listings` - Create listing
- `GET /api/listings/search` - Search listings (public)

### Photos
- `POST /api/photos/upload` - Get pre-signed upload URL
- `POST /api/photos/complete` - Finalize photo upload

### Inquiries
- `GET /api/inquiries` - Get user's inquiries
- `POST /api/inquiries` - Create inquiry
- `POST /api/inquiries/:id/messages` - Add message

### Freight
- `POST /api/freight` - Create freight request

### Moderation (Admin)
- `GET /api/moderation/flags` - Get pending flags
- `POST /api/moderation/flags` - Resolve flag
- `POST /api/moderation/listings/:id/approve` - Approve listing
- `POST /api/moderation/listings/:id/reject` - Reject listing

### Metrics
- `GET /api/metrics` - Platform metrics (JSON)

## Testing

### Unit Tests

```bash
pnpm test
```

Tests compliance rules, invite flow, and search functionality.

### E2E Tests

```bash
pnpm test:e2e
```

Runs Playwright tests for key user workflows.

## Database Schema

Key models:

- **Account**: Users with roles (buyer/seller/admin)
- **Company**: Business entities with verification status
- **Listing**: Pallet listings with photos and compliance
- **ComplianceFlag**: Automated quality checks
- **Inquiry**: Buyer-seller communication
- **FreightRequest**: Shipping quotes
- **Audit**: Full activity log

See `prisma/schema.prisma` for complete schema.

## Configuration

### Environment Variables

See `.env.example` for all configuration options:

- Database connection
- Redis connection
- MinIO/S3 credentials
- Email/SMTP settings
- NextAuth secret
- Map tiles URL
- Rate limiting
- Geo privacy (fuzz radius)

### Invite Codes

Create new invite codes via Prisma Studio or database:

```typescript
await prisma.inviteCode.create({
  data: {
    code: 'CUSTOM2024',
    role: 'seller',
    maxUses: 10,
    emailDomain: 'company.com', // Optional restriction
  }
})
```

## Compliance Rules

Automated checks via BullMQ workers:

1. **Missing Stamp**: Repaired pallets without center_block photo → High severity
2. **Inconsistent ISPM-15**: HT/MB claimed without bundle photo → Medium severity
3. **Missing Angles**: Required photo angles missing → Medium severity
4. **Title Validation**: Blocked keywords (CHEP, LPR, etc.) → Rejection

## Performance

- Search endpoint P95: <400ms on seed data
- PostGIS radius queries optimized with spatial indexes
- Redis rate limiting on all public endpoints
- Image hashing and EXIF extraction via background workers

## Security

- Helmet headers on all responses
- Rate limiting by IP and email
- RBAC with permission checks
- Server-side input validation (Zod)
- CSRF protection on mutations
- IP hashing for photo uploads
- Geo-fuzzing for location privacy (configurable)

## Production Deployment

### Database

1. Use managed PostgreSQL with PostGIS extension
2. Run `pnpm db:migrate:prod`
3. Set strong `DATABASE_URL`

### Environment

- Set `NODE_ENV=production`
- Generate secure `NEXTAUTH_SECRET` (32+ chars)
- Configure production SMTP
- Use S3 or production MinIO cluster
- Set up Redis cluster or managed service

### Workers

Deploy BullMQ workers separately:

```bash
node src/server/workers/queue.js
```

Scale workers horizontally as needed.

### Monitoring

- Logs: pino outputs JSON in production
- Metrics: `/api/metrics` endpoint (secure with auth)
- Alerts: Monitor compliance flag queue depth

## License

Proprietary - EPAL Marketplace MVP

## Support

For issues or questions, contact the development team.

---

**Built with Next.js 14, Prisma, and PostgreSQL**
