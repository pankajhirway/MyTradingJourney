# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

TradingJournalV2 is a professional trading journal application built with Next.js 15, TypeScript, and PostgreSQL. It helps traders capture trades, analyze performance, and refine their strategies through structured journaling.

**Tech Stack:**
- **Frontend:** Next.js 15 (App Router), React 19, TypeScript 5
- **UI:** Tailwind CSS 4, shadcn/ui components, Lucide icons
- **Backend:** Separate Express/Prisma server on port 4000
- **Database:** PostgreSQL with Prisma ORM
- **Auth:** Custom JWT-based authentication (not NextAuth.js despite being in dependencies)
- **State:** React hooks + TanStack Query, Zustand for global state
- **Forms:** React Hook Form + Zod validation

## Development Commands

```bash
# Install dependencies (uses bun)
bun install

# Start development server (port 3000, logs to dev.log)
bun run dev

# Build for production (creates standalone output)
bun run build

# Start production server (from standalone build)
bun run start

# Lint code
bun run lint

# Database commands
bun run db:push      # Push schema changes to database
bun run db:generate  # Generate Prisma client
bun run db:migrate   # Run database migrations
bun run db:reset     # Reset database (destructive)
bun run db:seed      # Seed database with sample data
```

## Architecture

### Monorepo Structure

This is a **frontend + backend** architecture:
- **Frontend:** Next.js app in `/src` (runs on port 3000)
- **Backend:** Separate server expected at `http://localhost:4000` (configured via `NEXT_PUBLIC_API_URL`)

### API Client (`src/lib/api.ts`)

Centralized API client that:
- Automatically adds `Authorization: Bearer <token>` header from `localStorage.getItem('auth_token')`
- Throws errors with message from backend response
- Exports `api` singleton with methods for:
  - **Auth:** `login()`, `signup()`, `getMe()`, `logout()`
  - **Trades:** `getTrades()`, `createTrade()`
  - **Strategies:** `getStrategies()`, `createStrategy()`, `getStrategy()`, `updateStrategy()`, `deleteStrategy()`
  - **Setups:** `getSetups()`, `createSetup()`, `getSetup()`
  - **Account:** `getDefaultAccount()`
  - **Analytics:** `getAnalyticsOverview()`

### Authentication Flow

1. **Login/Signup:** User credentials sent to backend → returns JWT token
2. **Token Storage:** Token stored in `localStorage` AND as `auth_token` cookie
3. **Middleware:** `src/middleware.ts` checks for `auth_token` cookie
   - **Public routes:** `/`, `/login`, `/signup`, `/dashboard`
   - `/dashboard` is public because it handles auth internally (shows `AuthForm` when not authenticated)
4. **Dashboard Auth Check:** `src/app/dashboard/page.tsx` validates token via `api.getMe()` on mount
5. **Logout:** Clears `localStorage`, removes cookie, redirects to `/`

**Important:** The dashboard page itself renders `<AuthForm />` when `isAuthenticated === false`, so unauthenticated users can access `/dashboard` to sign in.

### Key Components

| Component | Location | Purpose |
|-----------|----------|---------|
| `LandingPage` | `src/app/page.tsx` | Public landing page with marketing content |
| `TradingJournalDashboard` | `src/app/dashboard/page.tsx` | Main dashboard (shows AuthForm if unauthenticated) |
| `AuthForm` | `src/components/auth-form.tsx` | Login/signup form component |
| `TradeEntryForm` | `src/components/trade-entry-form.tsx` | Modal form for logging new trades |
| `TradeList` | `src/components/trade-list.tsx` | Table view of all trades |
| `StrategyManagement` | `src/components/strategy-management.tsx` | CRUD for trading strategies |

### Database Schema (Prisma)

Domain-Driven Design with `Trade` as aggregate root. Key models:
- **User** - Accounts, strategies, reviews, notes
- **Account** - Trading accounts with capital tracking
- **Trade** - Central trade record with entries, exits, risk metrics
- **Strategy** - Trading strategies with rules/checklists
- **Instrument** - Tradeable instruments (equities, futures, forex, crypto)
- **Setup** - Pattern tags for categorizing trades
- **Review** - Daily/weekly/monthly reviews with auto-generated statistics

Full schema in `prisma/schema.prisma`

## UI Components

Uses **shadcn/ui** pattern - components in `src/components/ui/` are NOT auto-generated. To add new components, use the CLI:
```bash
npx shadcn@latest add [component-name]
```

All shadcn components are based on Radix UI primitives with Tailwind styling.

## Styling

- **Tailwind CSS 4** with PostCSS
- **Theme:** Dark mode support via `next-themes` (currently using light/neutral theme)
- **Colors:** Uses CSS custom properties for theming (see `src/app/globals.css`)
- **Icons:** Lucide React (`lucide-react`)

## Environment Variables

Required in `.env` or `.env.local`:
```
NEXT_PUBLIC_API_URL=http://localhost:4000  # Backend API URL
DATABASE_URL=postgresql://...              # For Prisma (backend)
```

## Common Patterns

### Adding a New Page
1. Create folder in `src/app/[route]/`
2. Add `page.tsx` with `'use client'` directive (most pages use client components)
3. Add to `publicRoutes` in `src/middleware.ts` if no auth required

### API Integration
```typescript
import { api } from '@/lib/api'

// In component
useEffect(() => {
  const fetchData = async () => {
    try {
      const data = await api.getTrades()
      // handle data
    } catch (error) {
      console.error('Error:', error)
    }
  }
  fetchData()
}, [])
```

### Form Validation
Uses React Hook Form + Zod pattern:
```typescript
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
})

const form = useForm<z.infer<typeof schema>>({
  resolver: zodResolver(schema),
})
```

## Important Notes

- **Not a standalone app:** Requires separate backend server running on port 4000
- **Middleware:** `/dashboard` must remain in `publicRoutes` - auth is handled by the page itself
- **Token sync:** Both `localStorage` and cookie are used for auth (cookie for middleware, localStorage for API client)
- **Database changes:** After modifying `prisma/schema.prisma`, run `bun run db:push` or `bun run db:migrate`
- **Build output:** Uses Next.js standalone output for Docker deployment
