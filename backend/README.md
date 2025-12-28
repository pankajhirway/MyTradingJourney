# Trading Journal Backend API

RESTful API backend for the Trading Journal application.

## Features

- Express.js REST API
- JWT Authentication
- Swagger/OpenAPI Documentation
- Comprehensive Test Suite
- Prisma ORM for database access
- TypeScript support

## Getting Started

### Prerequisites

- Node.js 20+ or Bun
- PostgreSQL database
- Prisma CLI

### Installation

```bash
# Install dependencies
npm install

# Or with bun
bun install

# Generate Prisma client
bunx prisma generate
```

### Environment Variables

Create a `.env` file:

```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/trading_journal
JWT_SECRET=your-secret-key-change-me
PORT=4000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### Running the Server

```bash
# Development mode
npm run dev

# Production mode
npm run build
npm start
```

## API Documentation

Once the server is running, visit:
- Swagger UI: http://localhost:4000/api-docs

## Testing

```bash
# Run tests
npm test

# Run tests with coverage
npm run test:coverage
```

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/signup` - User registration
- `GET /api/auth/me` - Get current user

### Trades
- `GET /api/trades` - Get all trades
- `POST /api/trades` - Create a new trade

### Strategies
- `GET /api/strategies` - Get all strategies
- `POST /api/strategies` - Create a new strategy
- `GET /api/strategies/:id` - Get strategy by ID
- `PATCH /api/strategies/:id` - Update strategy
- `DELETE /api/strategies/:id` - Delete strategy

### Setups
- `GET /api/setups` - Get all setups
- `POST /api/setups` - Create a new setup
- `GET /api/setups/:id` - Get setup by ID

### Account
- `GET /api/account/default` - Get default account

### Analytics
- `GET /api/analytics/overview` - Get analytics overview

## Authentication

Most endpoints require authentication. Include the JWT token in the Authorization header:

```
Authorization: Bearer <your-token>
```

## Project Structure

```
backend/
├── src/
│   ├── config/        # Configuration files
│   ├── lib/           # Shared libraries
│   ├── middleware/     # Express middleware
│   ├── routes/         # API routes
│   ├── tests/          # Test files
│   └── server.ts       # Main server file
├── dist/              # Compiled JavaScript
└── package.json
```

