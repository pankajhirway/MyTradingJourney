# PostgreSQL Setup Guide

This guide will help you set up PostgreSQL for the Trading Journal application.

## Prerequisites

- PostgreSQL 14+ installed and running locally
- Node.js and Bun installed
- Access to your PostgreSQL instance (password, port, etc.)

## Step 1: Create PostgreSQL Database

### Using psql CLI:
```bash
# Connect to PostgreSQL
psql -U postgres

# Create database
CREATE DATABASE trading_journal;

# Create user (optional, if you want a dedicated user)
CREATE USER trading_journal_user WITH PASSWORD 'your_secure_password';

# Grant privileges
GRANT ALL PRIVILEGES ON DATABASE trading_journal TO trading_journal_user;

# Exit psql
\q
```

### Using pgAdmin:
1. Connect to your PostgreSQL server
2. Right-click on "Databases"
3. Select "Create > Database"
4. Name it `trading_journal`
5. Click "Save"

## Step 2: Update Environment Variables

1. Copy the example environment file:
```bash
cp .env.postgres.example .env
```

2. Update the `.env` file with your PostgreSQL credentials:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/trading_journal"

# Example:
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/trading_journal"

# Or with a dedicated user:
DATABASE_URL="postgresql://trading_journal_user:your_secure_password@localhost:5432/trading_journal"
```

3. Add JWT secret (generate a random string):
```env
JWT_SECRET="generate-a-random-secure-string-here"
```

You can generate a secure JWT secret with:
```bash
# On Linux/Mac:
openssl rand -base64 32

# Or use Node.js:
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

## Step 3: Run SQL Scripts

### Option A: Run all scripts in order

```bash
# Navigate to SQL directory
cd db/sql

# Run scripts in order
psql -U postgres -d trading_journal -f 01_create_schema.sql
psql -U postgres -d trading_journal -f 02_authentication.sql
psql -U postgres -d trading_journal -f 03_sample_data.sql
```

### Option B: Run scripts with connection string

```bash
# Run schema creation
psql "postgresql://postgres:your_password@localhost:5432/trading_journal" -f db/sql/01_create_schema.sql

# Run authentication tables
psql "postgresql://postgres:your_password@localhost:5432/trading_journal" -f db/sql/02_authentication.sql

# Run sample data (optional)
psql "postgresql://postgres:your_password@localhost:5432/trading_journal" -f db/sql/03_sample_data.sql
```

### Option C: Run from GUI (pgAdmin/DBeaver)

1. Open the SQL editor/tool
2. Connect to the `trading_journal` database
3. Open each SQL file (`01_create_schema.sql`, `02_authentication.sql`, `03_sample_data.sql`)
4. Execute them in order

## Step 4: Update Prisma Schema

The Prisma schema at `/prisma/schema.prisma` has been updated to use PostgreSQL.

### Generate Prisma Client

```bash
bun run db:generate
```

### Push schema to database (if needed)

```bash
bun run db:push
```

## Step 5: Install Dependencies

Authentication dependencies should already be installed. If not:

```bash
bun add bcryptjs jsonwebtoken jose
```

## Step 6: Start the Application

```bash
# Start development server
bun run dev
```

## SQL Scripts Overview

### 01_create_schema.sql
Creates all core database tables:
- `users` - User accounts
- `accounts` - Trading accounts
- `capital_events` - Deposits, withdrawals
- `instruments` - Market instruments
- `strategies` - Trading strategies
- `trades` - Trade records
- `trade_entries` - Trade executions
- `trade_exits` - Trade exits
- `setups` - Pattern tags
- `trade_setups` - Many-to-many relationship
- `notes` - Trade and review notes
- `attachments` - File attachments
- `reviews` - Periodic reviews
- `metrics_snapshots` - Performance metrics

### 02_authentication.sql
Creates authentication and security tables:
- `password_reset_tokens` - Password reset functionality
- `email_verification_tokens` - Email verification
- `refresh_tokens` - JWT refresh tokens
- `user_sessions` - Active user sessions
- `audit_logs` - Security audit trail
- `user_preferences` - User settings

Also includes:
- Utility functions (email_exists, get_user_by_email, create_audit_log)
- Database views (active_sessions, users_with_preferences, account_summary)
- Automatic cleanup job function

### 03_sample_data.sql
Inserts sample data for testing:
- 3 demo users
- 3 trading accounts
- 14 instruments (stocks, futures, forex, crypto, options)
- 3 strategies
- 15 setup patterns
- 3 sample trades with entries, exits, and setups
- Sample capital events and notes

## Testing Authentication

### Signup
```bash
curl -X POST http://localhost:3000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123",
    "name": "Test User",
    "experienceLevel": "intermediate",
    "baseCurrency": "USD"
  }'
```

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "trader@example.com",
    "password": "password123"
  }'
```

### Get Current User
```bash
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer YOUR_JWT_TOKEN_HERE"
```

## Demo Credentials

After running `03_sample_data.sql`, you can use these demo credentials:

| Email                    | Password      | Experience Level |
|--------------------------|--------------|----------------|
| trader@example.com        | password123  | Advanced       |
| swingtrader@example.com | password123  | Intermediate   |
| daytrader@example.com  | password123  | Advanced       |

**Note:** The password hashes in the sample data use bcrypt. The actual plaintext password for all demo users is `password123`.

## Database Connection Troubleshooting

### Connection Refused
```bash
# Check if PostgreSQL is running
pg_isready

# Or check service status
# On Linux:
systemctl status postgresql

# On macOS (Homebrew):
brew services list | grep postgresql
```

### Authentication Failed
```bash
# Check PostgreSQL config for authentication method
# File: pg_hba.conf (usually in /etc/postgresql/14/main/)

# Make sure it allows your connection type
# For local development:
local   all             all                                     md5
host    all             all             127.0.0.1/32            md5
```

### Port Issues
```bash
# Check which port PostgreSQL is using
netstat -an | grep 5432

# Or
lsof -i :5432
```

## Common PostgreSQL Commands

```bash
# Connect to database
psql -U postgres -d trading_journal

# List all databases
\l

# Connect to a specific database
\c trading_journal

# List all tables
\dt

# Describe a table
\d table_name

# Show table structure with indexes
\d+ table_name

# Run SQL from file
\i /path/to/script.sql

# Exit psql
\q
```

## Next Steps

After setting up PostgreSQL:

1. ✅ Database is created and schema is initialized
2. ✅ Sample data is inserted (optional)
3. ✅ Environment variables are configured
4. ✅ Prisma client is generated
5. ✅ Authentication API endpoints are ready

Now you can:
- Sign up new users via `/api/auth/signup`
- Login via `/api/auth/login`
- Access protected routes with JWT tokens
- Start using the Trading Journal application

## Security Notes

1. **Change the JWT_SECRET** in production - never use the default
2. **Update sample passwords** before deploying to production
3. **Use strong passwords** for PostgreSQL users
4. **Enable SSL/TLS** for database connections in production
5. **Regular backups** - set up automated database backups
6. **Implement rate limiting** on authentication endpoints
7. **Add email verification** for new user signups

## Database Backup

```bash
# Backup database
pg_dump -U postgres trading_journal > backup_$(date +%Y%m%d).sql

# Restore database
psql -U postgres trading_journal < backup_20231226.sql

# Or using pg_dump with compression
pg_dump -U postgres -d trading_journal -F c -f backup_20231226.dump
```

## Cleanup

To clean expired tokens and old sessions, you can run:

```sql
SELECT cleanup_expired_tokens();
```

Or set up a cron job to run it daily:
```bash
# Add to crontab
0 2 * * * psql -U postgres -d trading_journal -c "SELECT cleanup_expired_tokens();"
```
