import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import request from 'supertest'
import app from '../server'
import { db } from '../lib/db'
import bcrypt from 'bcryptjs'
import { SignJWT } from 'jose'

describe('Analytics API', () => {
  let testUser: { id: string; email: string }
  let authToken: string
  let testAccount: { id: string }
  let testInstrument: { id: string }

  beforeAll(async () => {
    // Create test user
    const hashedPassword = await bcrypt.hash('testpassword123', 10)
    const user = await db.user.create({
      data: {
        email: 'analytics@example.com',
        name: 'Analytics Test User',
        passwordHash: hashedPassword,
        baseCurrency: 'USD',
        timezone: 'UTC',
      },
    })
    testUser = { id: user.id, email: user.email }

    // Create test account
    const account = await db.account.create({
      data: {
        userId: user.id,
        name: 'Test Account',
        accountType: 'Cash',
        baseCurrency: 'USD',
        startingCapital: 10000,
        currentCapital: 10000,
      },
    })
    testAccount = { id: account.id }

    // Create test instrument
    const instrument = await db.instrument.create({
      data: {
        symbol: 'TSLA',
        exchange: 'NASDAQ',
        instrumentType: 'Equity',
        tickSize: 0.01,
        lotSize: 1,
        currency: 'USD',
      },
    })
    testInstrument = { id: instrument.id }

    // Create some test trades with R-multiples
    await db.trade.createMany({
      data: [
        {
          accountId: account.id,
          userId: user.id,
          instrumentId: instrument.id,
          direction: 'Long',
          state: 'Closed',
          realizedRMultiple: 2.5,
          openedAt: new Date(),
          closedAt: new Date(),
        },
        {
          accountId: account.id,
          userId: user.id,
          instrumentId: instrument.id,
          direction: 'Long',
          state: 'Closed',
          realizedRMultiple: -1.0,
          openedAt: new Date(),
          closedAt: new Date(),
        },
        {
          accountId: account.id,
          userId: user.id,
          instrumentId: instrument.id,
          direction: 'Short',
          state: 'Closed',
          realizedRMultiple: 1.5,
          openedAt: new Date(),
          closedAt: new Date(),
        },
      ],
    })

    // Generate auth token
    const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production'
    const secret = new TextEncoder().encode(JWT_SECRET)
    authToken = await new SignJWT({ userId: user.id, email: user.email })
      .setProtectedHeader({ alg: 'HS256' })
      .setIssuedAt()
      .setExpirationTime('7d')
      .sign(secret)
  })

  afterAll(async () => {
    // Cleanup
    if (testUser) {
      await db.trade.deleteMany({ where: { userId: testUser.id } })
      await db.account.delete({ where: { id: testAccount.id } })
      await db.user.delete({ where: { id: testUser.id } })
    }
    if (testInstrument) {
      await db.instrument.delete({ where: { id: testInstrument.id } })
    }
  })

  describe('GET /api/analytics/overview', () => {
    it('should get analytics overview with valid token', async () => {
      const response = await request(app)
        .get('/api/analytics/overview')
        .set('Authorization', `Bearer ${authToken}`)

      expect(response.status).toBe(200)
      expect(response.body).toHaveProperty('totalTrades')
      expect(response.body).toHaveProperty('winningTrades')
      expect(response.body).toHaveProperty('losingTrades')
      expect(response.body).toHaveProperty('winRate')
      expect(response.body).toHaveProperty('expectancy')
      expect(response.body).toHaveProperty('profitFactor')
    })

    it('should return zero values when no trades exist', async () => {
      // Create a user with no trades
      const hashedPassword = await bcrypt.hash('testpassword123', 10)
      const newUser = await db.user.create({
        data: {
          email: 'notrades@example.com',
          name: 'No Trades User',
          passwordHash: hashedPassword,
          baseCurrency: 'USD',
          timezone: 'UTC',
        },
      })

      const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production'
      const secret = new TextEncoder().encode(JWT_SECRET)
      const newToken = await new SignJWT({ userId: newUser.id, email: newUser.email })
        .setProtectedHeader({ alg: 'HS256' })
        .setIssuedAt()
        .setExpirationTime('7d')
        .sign(secret)

      const response = await request(app)
        .get('/api/analytics/overview')
        .set('Authorization', `Bearer ${newToken}`)

      expect(response.status).toBe(200)
      expect(response.body.totalTrades).toBe(0)
      expect(response.body.winRate).toBe(0)

      // Cleanup
      await db.user.delete({ where: { id: newUser.id } })
    })

    it('should reject request without token', async () => {
      const response = await request(app)
        .get('/api/analytics/overview')

      expect(response.status).toBe(401)
    })
  })
})

