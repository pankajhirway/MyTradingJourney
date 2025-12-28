import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import request from 'supertest'
import app from '../server'
import { db } from '../lib/db'
import bcrypt from 'bcryptjs'
import { SignJWT } from 'jose'

describe('Trades API', () => {
  let testUser: { id: string; email: string }
  let authToken: string
  let testAccount: { id: string }
  let testInstrument: { id: string }

  beforeAll(async () => {
    // Create test user
    const hashedPassword = await bcrypt.hash('testpassword123', 10)
    const user = await db.user.create({
      data: {
        email: 'trades@example.com',
        name: 'Trades Test User',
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
        symbol: 'AAPL',
        exchange: 'NASDAQ',
        instrumentType: 'Equity',
        tickSize: 0.01,
        lotSize: 1,
        currency: 'USD',
      },
    })
    testInstrument = { id: instrument.id }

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
      await db.account.deleteMany({ where: { userId: testUser.id } })
      await db.user.deleteMany({ where: { id: testUser.id } })
    }
    if (testInstrument) {
      await db.instrument.delete({ where: { id: testInstrument.id } })
    }
  })

  describe('GET /api/trades', () => {
    it('should get trades with valid token', async () => {
      const response = await request(app)
        .get('/api/trades')
        .set('Authorization', `Bearer ${authToken}`)

      expect(response.status).toBe(200)
      expect(response.body).toHaveProperty('trades')
      expect(Array.isArray(response.body.trades)).toBe(true)
    })

    it('should reject request without token', async () => {
      const response = await request(app)
        .get('/api/trades')

      expect(response.status).toBe(401)
    })
  })

  describe('POST /api/trades', () => {
    it('should create a new trade', async () => {
      const response = await request(app)
        .post('/api/trades')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          instrumentId: testInstrument.id,
          direction: 'Long',
          thesis: 'Test thesis',
          plannedEntryPrice: 150.00,
          orderType: 'Market',
          quantity: 10,
          plannedRisk: 100,
        })

      expect(response.status).toBe(201)
      expect(response.body).toHaveProperty('trade')
      expect(response.body.trade.direction).toBe('Long')

      // Cleanup
      await db.trade.delete({ where: { id: response.body.trade.id } })
    })

    it('should reject trade creation without required fields', async () => {
      const response = await request(app)
        .post('/api/trades')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          direction: 'Long',
        })

      expect(response.status).toBe(500) // Will fail due to missing instrumentId
    })
  })
})

