# Backend/Frontend Separation Guide

This document explains the separation of the Trading Journal application into a backend API and frontend application.

## Architecture Overview

The application has been separated into:

1. **Backend** (`/backend`) - Express.js REST API
2. **Frontend** (`/src`) - Next.js React application

## Backend Structure

```
backend/
├── src/
│   ├── config/        # Configuration (Swagger, etc.)
│   ├── lib/           # Shared libraries (database, etc.)
│   ├── middleware/    # Express middleware (auth, error handling)
│   ├── routes/        # API route handlers
│   ├── tests/         # Test files
│   └── server.ts     # Main server file
├── Dockerfile
├── package.json
└── tsconfig.json
```

## Frontend Changes

The frontend now uses a centralized API client (`src/lib/api.ts`) that communicates with the backend API instead of Next.js API routes.

### Environment Variables

Add to your `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000
```

### Updating API Calls

All API calls should now use the `api` client from `src/lib/api.ts`:

```typescript
import { api } from '@/lib/api'

// Instead of: fetch('/api/auth/login', ...)
const response = await api.login(email, password)
```

## Running the Application

### Development

1. **Start Backend:**
   ```bash
   cd backend
   npm install
   npm run dev
   ```

2. **Start Frontend:**
   ```bash
   npm install
   npm run dev
   ```

### Docker Compose

```bash
docker compose up --build
```

This will start:
- PostgreSQL (port 5432)
- pgAdmin (port 5050)
- Redis (port 6379)
- Backend API (port 4000)
- Frontend (port 3000)

## API Documentation

Once the backend is running, visit:
- **Swagger UI**: http://localhost:4000/api-docs

## Testing

### Backend Tests

```bash
cd backend
npm test
npm run test:coverage
```

### Test Coverage

The backend includes comprehensive tests for:
- Authentication (login, signup, me)
- Trades (CRUD operations)
- Strategies (CRUD operations)

## Migration Checklist

- [x] Backend API created with Express
- [x] All API routes moved to backend
- [x] Swagger documentation added
- [x] Test suite created
- [x] Docker configuration updated
- [ ] Frontend updated to use API client (in progress)
- [ ] Environment variables configured
- [ ] Documentation updated

## Next Steps

1. Update all frontend components to use the `api` client
2. Remove old Next.js API routes from `/src/app/api`
3. Update environment variables
4. Test the full application flow

## API Endpoints

### Authentication
- `POST /api/auth/login`
- `POST /api/auth/signup`
- `GET /api/auth/me`

### Trades
- `GET /api/trades`
- `POST /api/trades`

### Strategies
- `GET /api/strategies`
- `POST /api/strategies`
- `GET /api/strategies/:id`
- `PATCH /api/strategies/:id`
- `DELETE /api/strategies/:id`

### Setups
- `GET /api/setups`
- `POST /api/setups`
- `GET /api/setups/:id`

### Account
- `GET /api/account/default`

### Analytics
- `GET /api/analytics/overview`

All endpoints (except auth) require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

