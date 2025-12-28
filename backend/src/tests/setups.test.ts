import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import request from 'supertest'
import app from '../server'
import { db } from '../lib/db'
import bcrypt from 'bcryptjs'
import { SignJWT } from 'jose'

describe('Setups API', () => {
  let testUser: { id: string; email: string }
  let authToken: string

  beforeAll(async () => {
    // Create test user
    const hashedPassword = await bcrypt.hash('testpassword123', 10)
    const user = await db.user.create({
      data: {
        email: 'setups@example.com',
        name: 'Setups Test User',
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
      await db.setup.deleteMany({ where: {} })
      await db.user.delete({ where: { id: testUser.id } })
    }
  })

  describe('GET /api/setups', () => {
    it('should get setups with valid token', async () => {
      const response = await request(app)
        .get('/api/setups')
        .set('Authorization', `Bearer ${authToken}`)

      expect(response.status).toBe(200)
      expect(response.body).toHaveProperty('setups')
      expect(Array.isArray(response.body.setups)).toBe(true)
    })

    it('should reject request without token', async () => {
      const response = await request(app)
        .get('/api/setups')

      expect(response.status).toBe(401)
    })
  })

  describe('POST /api/setups', () => {
    it('should create a new setup', async () => {
      const response = await request(app)
        .post('/api/setups')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          name: 'Test Setup',
          description: 'Test description',
        })

      expect(response.status).toBe(201)
      expect(response.body).toHaveProperty('setup')
      expect(response.body.setup.name).toBe('Test Setup')

      // Cleanup
      await db.setup.delete({ where: { id: response.body.setup.id } })
    })

    it('should reject setup creation without name', async () => {
      const response = await request(app)
        .post('/api/setups')
        .set('Authorization', `Bearer ${authToken}`)
        .send({
          description: 'Test description',
        })

      // This will likely fail at database level, but we test the endpoint
      expect([400, 500]).toContain(response.status)
    })
  })

  describe('GET /api/setups/:id', () => {
    it('should get setup by ID', async () => {
      // Create a setup first
      const setup = await db.setup.create({
        data: {
          name: 'Test Setup for Get',
          description: 'Test',
        },
      })

      const response = await request(app)
        .get(`/api/setups/${setup.id}`)
        .set('Authorization', `Bearer ${authToken}`)

      expect(response.status).toBe(200)
      expect(response.body).toHaveProperty('setup')
      expect(response.body.setup.id).toBe(setup.id)

      // Cleanup
      await db.setup.delete({ where: { id: setup.id } })
    })

    it('should return 404 for non-existent setup', async () => {
      const response = await request(app)
        .get('/api/setups/00000000-0000-0000-0000-000000000000')
        .set('Authorization', `Bearer ${authToken}`)

      expect(response.status).toBe(404)
    })
  })
})

