# Testing Guide

## Backend API Tests

### Running Tests

```bash
cd backend
npm test
```

### Test Coverage

```bash
cd backend
npm run test:coverage
```

### Test Files

- `backend/src/tests/auth.test.ts` - Authentication tests
- `backend/src/tests/trades.test.ts` - Trades API tests
- `backend/src/tests/strategies.test.ts` - Strategies API tests
- `backend/src/tests/setups.test.ts` - Setups API tests
- `backend/src/tests/account.test.ts` - Account API tests
- `backend/src/tests/analytics.test.ts` - Analytics API tests

## Manual Testing Flow

### 1. Start Services

```bash
# Terminal 1: Start Backend
cd backend
npm run dev

# Terminal 2: Start Frontend
npm run dev

# Terminal 3: Start Database (if not using Docker)
docker compose up postgres
```

### 2. Test Authentication Flow

1. **Sign Up:**
   - Navigate to http://localhost:3000
   - Click "Sign Up" tab
   - Fill in form:
     - Name: Test User
     - Email: test@example.com
     - Password: password123
     - Select experience level, risk preference, etc.
   - Click "Create Account"
   - Should automatically log in and redirect to dashboard

2. **Sign In:**
   - Log out (clear localStorage or use incognito)
   - Navigate to http://localhost:3000
   - Click "Sign In" tab
   - Enter credentials:
     - Email: test@example.com
     - Password: password123
   - Click "Sign In"
   - Should redirect to dashboard

3. **Protected Routes:**
   - Try accessing http://localhost:3000/dashboard without logging in
   - Should redirect to login page

### 3. Test Dashboard

1. **View Overview:**
   - Should display account balance, P&L, win rate, expectancy
   - Should show recent trades (if any)

2. **View Trades:**
   - Click "Trades" tab
   - Should display list of trades
   - Test search and filtering

3. **View Strategies:**
   - Click "Strategies" tab
   - Should display list of strategies
   - Test creating, editing, deleting strategies

### 4. Test Trade Entry

1. **Create Trade:**
   - Click "New Trade" button
   - Fill in trade details:
     - Planning stage: thesis, market context
     - Entry stage: price, quantity, order type
     - Risk stage: stop loss, risk amount
     - Review stage: verify all details
   - Submit trade
   - Should appear in trades list

### 5. Test API Endpoints

Use Swagger UI at http://localhost:4000/api-docs:

1. **Test Auth Endpoints:**
   - POST /api/auth/login
   - POST /api/auth/signup
   - GET /api/auth/me (requires auth token)

2. **Test Trades Endpoints:**
   - GET /api/trades (requires auth)
   - POST /api/trades (requires auth)

3. **Test Strategies Endpoints:**
   - GET /api/strategies (requires auth)
   - POST /api/strategies (requires auth)
   - GET /api/strategies/:id (requires auth)
   - PATCH /api/strategies/:id (requires auth)
   - DELETE /api/strategies/:id (requires auth)

4. **Test Other Endpoints:**
   - GET /api/setups (requires auth)
   - GET /api/account/default (requires auth)
   - GET /api/analytics/overview (requires auth)

## Integration Testing Checklist

### Authentication
- [ ] User can sign up
- [ ] User can log in
- [ ] User can log out
- [ ] Protected routes require authentication
- [ ] Invalid credentials are rejected
- [ ] Token expiration is handled

### Trades
- [ ] User can view trades list
- [ ] User can create a new trade
- [ ] Trades are filtered by user
- [ ] Trade data is displayed correctly

### Strategies
- [ ] User can view strategies list
- [ ] User can create a strategy
- [ ] User can update a strategy
- [ ] User can delete a strategy
- [ ] Strategies are filtered by user

### Setups
- [ ] User can view setups list
- [ ] User can create a setup
- [ ] Setups are displayed correctly

### Account
- [ ] User can view default account
- [ ] Account data is correct

### Analytics
- [ ] Analytics overview displays correctly
- [ ] Metrics are calculated correctly
- [ ] Empty state is handled

## API Testing with cURL

### Login
```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

### Get Trades (with token)
```bash
curl -X GET http://localhost:4000/api/trades \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Create Strategy (with token)
```bash
curl -X POST http://localhost:4000/api/strategies \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Strategy",
    "market": "Stocks",
    "timeframe": "Daily",
    "entryRules": "Test rules",
    "exitRules": "Test exit"
  }'
```

## Troubleshooting

### Backend not starting
- Check if port 4000 is available
- Verify DATABASE_URL is correct
- Check Prisma client is generated: `npx prisma generate`

### Frontend not connecting to backend
- Verify NEXT_PUBLIC_API_URL is set in `.env.local`
- Check backend is running on port 4000
- Check CORS settings in backend

### Authentication failing
- Verify JWT_SECRET is set
- Check token is being stored in localStorage
- Verify token format in Authorization header

### Database errors
- Ensure PostgreSQL is running
- Check DATABASE_URL connection string
- Run migrations: `npx prisma migrate dev`

