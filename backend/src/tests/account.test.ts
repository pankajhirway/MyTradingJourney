import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import request from 'supertest'
import app from '../server'
import { db } from '../lib/db'
import bcrypt from 'bcryptjs'
import { SignJWT } from 'jose'

describe('Account API', () => {
  let testUser: { id: string; email: string }
  let authToken: string
  let testAccount: { id: string }

  beforeAll(async () => {
    // Create test user
    const hashedPassword = await bcrypt.hash('testpassword123', 10)
    const user = await db.user.create({
      data: {
        email: 'account@example.com',
        name: 'Account Test User',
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
    if (testAccount) {
      await db.account.delete({ where: { id: testAccount.id } })
    }
    if (testUser) {
      await db.user.delete({ where: { id: testUser.id } })
    }
  })

  describe('GET /api/account/default', () => {
    it('should get default account with valid token', async () => {
      const response = await request(app)
        .get('/api/account/default')
        .set('Authorization', `Bearer ${authToken}`)

      expect(response.status).toBe(200)
      expect(response.body).toHaveProperty('id')
      expect(response.body).toHaveProperty('name')
      expect(response.body).toHaveProperty('baseCurrency')
      expect(response.body).toHaveProperty('startingCapital')
      expect(response.body).toHaveProperty('currentCapital')
    })

    it('should reject request without token', async () => {
      const response = await request(app)
        .get('/api/account/default')

      expect(response.status).toBe(401)
    })
  })
})

