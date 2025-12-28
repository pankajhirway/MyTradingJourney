import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import request from 'supertest'
import app from '../server'
import { db } from '../lib/db'
import bcrypt from 'bcryptjs'

describe('Auth API', () => {
  let testUser: { id: string; email: string; password: string }
  let authToken: string

  beforeAll(async () => {
    // Create a test user
    const hashedPassword = await bcrypt.hash('testpassword123', 10)
    const user = await db.user.create({
      data: {
        email: 'test@example.com',
        name: 'Test User',
        passwordHash: hashedPassword,
        baseCurrency: 'USD',
        timezone: 'UTC',
      },
    })
    testUser = { id: user.id, email: user.email, password: 'testpassword123' }
  })

  afterAll(async () => {
    // Cleanup test user
    if (testUser) {
      await db.user.deleteMany({ where: { email: testUser.email } })
    }
  })

  describe('POST /api/auth/login', () => {
    it('should login with valid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password,
        })

      expect(response.status).toBe(200)
      expect(response.body).toHaveProperty('token')
      expect(response.body).toHaveProperty('user')
      expect(response.body.user.email).toBe(testUser.email)
      authToken = response.body.token
    })

    it('should reject invalid email', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'invalid@example.com',
          password: 'testpassword123',
        })

      expect(response.status).toBe(401)
      expect(response.body).toHaveProperty('error')
    })

    it('should reject invalid password', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: 'wrongpassword',
        })

      expect(response.status).toBe(401)
      expect(response.body).toHaveProperty('error')
    })

    it('should validate email format', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'invalid-email',
          password: 'testpassword123',
        })

      expect(response.status).toBe(400)
    })
  })

  describe('POST /api/auth/signup', () => {
    it('should create a new user', async () => {
      const response = await request(app)
        .post('/api/auth/signup')
        .send({
          email: 'newuser@example.com',
          password: 'password123',
          name: 'New User',
          baseCurrency: 'USD',
          timezone: 'UTC',
        })

      expect(response.status).toBe(201)
      expect(response.body).toHaveProperty('token')
      expect(response.body).toHaveProperty('user')
      expect(response.body.user.email).toBe('newuser@example.com')

      // Cleanup
      await db.user.delete({ where: { email: 'newuser@example.com' } })
    })

    it('should reject duplicate email', async () => {
      const response = await request(app)
        .post('/api/auth/signup')
        .send({
          email: testUser.email,
          password: 'password123',
          name: 'Duplicate User',
        })

      expect(response.status).toBe(400)
      expect(response.body.error).toContain('already exists')
    })

    it('should validate password length', async () => {
      const response = await request(app)
        .post('/api/auth/signup')
        .send({
          email: 'shortpass@example.com',
          password: 'short',
          name: 'Test User',
        })

      expect(response.status).toBe(400)
    })
  })

  describe('GET /api/auth/me', () => {
    it('should get current user with valid token', async () => {
      const loginResponse = await request(app)
        .post('/api/auth/login')
        .send({
          email: testUser.email,
          password: testUser.password,
        })

      const token = loginResponse.body.token

      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${token}`)

      expect(response.status).toBe(200)
      expect(response.body).toHaveProperty('user')
      expect(response.body.user.email).toBe(testUser.email)
    })

    it('should reject request without token', async () => {
      const response = await request(app)
        .get('/api/auth/me')

      expect(response.status).toBe(401)
    })

    it('should reject request with invalid token', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid-token')

      expect(response.status).toBe(401)
    })
  })
})

