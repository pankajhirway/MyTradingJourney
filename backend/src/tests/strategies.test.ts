import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import request from 'supertest'
import app from '../server'
import { db } from '../lib/db'
import bcrypt from 'bcryptjs'
import { SignJWT } from 'jose'

describe('Strategies API', () => {
  let testUser: { id: string; email: string }
  let authToken: string

  beforeAll(async () => {
    // Create test user
    const hashedPassword = await bcrypt.hash('testpassword123', 10)
    const user = await db.user.create({
      data: {
        email: 'strategies@example.com',
        name: 'Strategies Test User',
        passwordHash: hashedPassword,
        baseCurrency: 'USD',
        timezone: 'UTC',
      },
    })
    testUser = { id: user.id, email: user.email }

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
      await db.strategy.deleteMany({ where: { userId: testUser.id } })
      await db.user.deleteMany({ where: { id: testUser.id } })
    }
  })

  describe('GET /api/strategies', () => {
    it('should get strategies with valid token', async () => {
      const response = await request(app)
        .get('/api/strategies')
        .set('Authorization', `Bearer ${authToken}`)

      expect(response.status).toBe(200)
      expect(response.body).toHaveProperty('strategies')
      expect(Array.isArray(response.body.strategies)).toBe(true)
    })
  })

  describe('POST /api/strategies', () => {
    it('should create a new strategy', async () => {
      const response = await request(app)
        .post('/api/strategies')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Test Strategy',
          market: 'Stocks',
          timeframe: 'Daily',
          entryRules: 'Test entry rules',
          exitRules: 'Test exit rules',
        })

      expect(response.status).toBe(201)
      expect(response.body).toHaveProperty('strategy')
      expect(response.body.strategy.name).toBe('Test Strategy')

      // Cleanup
      await db.strategy.delete({ where: { id: response.body.strategy.id } })
    })
  })
})

