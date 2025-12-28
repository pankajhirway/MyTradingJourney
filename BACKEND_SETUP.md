# Backend Setup and Testing Guide

## Summary

The Trading Journal application has been successfully separated into:
- **Backend**: Express.js REST API with Swagger documentation
- **Frontend**: Next.js React application

## What Was Created

### Backend Structure
- ✅ Express.js server with TypeScript
- ✅ JWT authentication middleware
- ✅ All API routes migrated from Next.js
- ✅ Swagger/OpenAPI documentation
- ✅ Comprehensive test suite (Vitest)
- ✅ Docker configuration

### API Endpoints

All endpoints are documented in Swagger at `http://localhost:4000/api-docs`

**Authentication:**
- `POST /api/auth/login`
- `POST /api/auth/signup`
- `GET /api/auth/me`

**Trades:**
- `GET /api/trades`
- `POST /api/trades`

**Strategies:**
- `GET /api/strategies`
- `POST /api/strategies`
- `GET /api/strategies/:id`
- `PATCH /api/strategies/:id`
- `DELETE /api/strategies/:id`

**Setups:**
- `GET /api/setups`
- `POST /api/setups`
- `GET /api/setups/:id`

**Account:**
- `GET /api/account/default`

**Analytics:**
- `GET /api/analytics/overview`

## Quick Start

### 1. Backend Setup

```bash
cd backend
npm install

# Copy Prisma schema (or create symlink)
# The backend needs access to the Prisma schema
# Option 1: Create symlink
ln -s ../prisma prisma

# Option 2: Copy schema
cp -r ../prisma .

# Generate Prisma client
npx prisma generate

# Create .env file
cp .env.example .env
# Edit .env with your database URL

# Run in development
npm run dev
```

### 2. Frontend Setup

```bash
# Create .env.local
echo "NEXT_PUBLIC_API_URL=http://localhost:4000" > .env.local

# Install dependencies (if not already done)
npm install

# Run frontend
npm run dev
```

### 3. Docker Compose

```bash
# Build and start all services
docker compose up --build

# Services will be available at:
# - Frontend: http://localhost:3000
# - Backend API: http://localhost:4000
# - API Docs: http://localhost:4000/api-docs
# - PostgreSQL: localhost:5432
# - pgAdmin: http://localhost:5050
```

## Testing

### Run Backend Tests

```bash
cd backend
npm test

# With coverage
npm run test:coverage
```

### Test Coverage

The test suite includes:
- ✅ Authentication tests (login, signup, me)
- ✅ Trades API tests
- ✅ Strategies API tests

## Swagger Documentation

Once the backend is running:
1. Visit http://localhost:4000/api-docs
2. All endpoints are documented with request/response schemas
3. You can test endpoints directly from Swagger UI

## Environment Variables

### Backend (.env)
```env
DATABASE_URL=postgresql://postgres:postgres_password_change_me@localhost:5432/trading_journal
JWT_SECRET=your-jwt-secret-change-me-in-production-generate-with-openssl-rand-base64-32
PORT=4000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:4000
```

## Migration Notes

### Frontend API Calls

Update frontend components to use the new API client:

```typescript
// Old way (Next.js API routes)
const response = await fetch('/api/auth/login', {
  method: 'POST',
  body: JSON.stringify({ email, password }),
})

// New way (Backend API)
import { api } from '@/lib/api'
const response = await api.login(email, password)
```

### Removing Old API Routes

After migrating all frontend calls, you can remove:
- `src/app/api/` directory (all Next.js API routes)

## Troubleshooting

### Prisma Client Issues

If you get Prisma client errors:
```bash
cd backend
npx prisma generate --schema=../prisma/schema.prisma
```

### Database Connection

Ensure PostgreSQL is running:
```bash
docker compose up postgres
# or
psql -h localhost -U postgres -d trading_journal
```

### Port Conflicts

If ports are already in use:
- Backend: Change `PORT` in backend `.env`
- Frontend: Change port in `package.json` scripts

## Next Steps

1. ✅ Backend API created
2. ✅ Swagger documentation added
3. ✅ Tests created
4. ✅ Docker configuration updated
5. ⏳ Update frontend components to use `api` client
6. ⏳ Remove old Next.js API routes
7. ⏳ Add more comprehensive tests
8. ⏳ Add API rate limiting
9. ⏳ Add request validation middleware

## Support

For issues or questions:
- Check Swagger docs: http://localhost:4000/api-docs
- Review test files in `backend/src/tests/`
- Check server logs for errors

