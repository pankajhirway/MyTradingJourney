import { Router, Request, Response } from 'express'
import { db } from '../lib/db'
import bcrypt from 'bcryptjs'
import { SignJWT } from 'jose'
import { z } from 'zod'
import { authMiddleware, AuthRequest } from '../middleware/auth'

const router = Router()
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production'

// Validation schemas
const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

const signupSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  experienceLevel: z.enum(['beginner', 'intermediate', 'advanced', 'professional']).optional(),
  baseCurrency: z.string().optional().default('USD'),
  timezone: z.string().optional().default('UTC'),
  riskPreference: z.enum(['conservative', 'moderate', 'aggressive']).optional(),
})

// Helper function to generate JWT token
async function generateToken(userId: string, email: string) {
  const secret = new TextEncoder().encode(JWT_SECRET)
  const token = await new SignJWT({ userId, email })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secret)
  return token
}

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: User login
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 token:
 *                   type: string
 *                 user:
 *                   $ref: '#/components/schemas/User'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.post('/login', async (req: Request, res: Response) => {
  try {
    const validatedData = loginSchema.parse(req.body)

    const user = await db.user.findUnique({
      where: { email: validatedData.email },
    })

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' })
    }

    const isPasswordValid = await bcrypt.compare(validatedData.password, user.passwordHash)

    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid email or password' })
    }

    const token = await generateToken(user.id, user.email)

    const ipAddress = req.ip || req.headers['x-forwarded-for'] || 'unknown'
    const userAgent = req.headers['user-agent'] || 'unknown'

    const session = await db.session.create({
      data: {
        userId: user.id,
        sessionToken: token,
        ipAddress: Array.isArray(ipAddress) ? ipAddress[0] : ipAddress,
        userAgent,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    })

    await db.auditLog.create({
      data: {
        userId: user.id,
        action: 'LOGIN',
        ipAddress: Array.isArray(ipAddress) ? ipAddress[0] : ipAddress,
        userAgent,
        success: true,
      },
    })

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        experienceLevel: user.experienceLevel,
        baseCurrency: user.baseCurrency,
        timezone: user.timezone,
      },
      session: {
        id: session.id,
        expiresAt: session.expiresAt,
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: error.issues })
    }
    console.error('Login error:', error)
    res.status(500).json({ error: 'Login failed' })
  }
})

/**
 * @swagger
 * /api/auth/signup:
 *   post:
 *     summary: User signup
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *               - name
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *                 minLength: 8
 *               name:
 *                 type: string
 *               experienceLevel:
 *                 type: string
 *                 enum: [beginner, intermediate, advanced, professional]
 *               baseCurrency:
 *                 type: string
 *                 default: USD
 *               timezone:
 *                 type: string
 *                 default: UTC
 *               riskPreference:
 *                 type: string
 *                 enum: [conservative, moderate, aggressive]
 *     responses:
 *       201:
 *         description: User created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 token:
 *                   type: string
 *                 user:
 *                   $ref: '#/components/schemas/User'
 *       400:
 *         $ref: '#/components/responses/BadRequestError'
 */
router.post('/signup', async (req: Request, res: Response) => {
  try {
    const validatedData = signupSchema.parse(req.body)

    const existingUser = await db.user.findUnique({
      where: { email: validatedData.email },
    })

    if (existingUser) {
      return res.status(400).json({ error: 'User with this email already exists' })
    }

    const passwordHash = await bcrypt.hash(validatedData.password, 10)

    const user = await db.user.create({
      data: {
        email: validatedData.email,
        name: validatedData.name,
        passwordHash,
        experienceLevel: validatedData.experienceLevel || null,
        baseCurrency: validatedData.baseCurrency || 'USD',
        timezone: validatedData.timezone || 'UTC',
        riskPreference: validatedData.riskPreference || null,
      },
      select: {
        id: true,
        email: true,
        name: true,
        experienceLevel: true,
        baseCurrency: true,
        timezone: true,
        createdAt: true,
      },
    })

    await db.userPreference.create({
      data: {
        userId: user.id,
        theme: 'light',
        language: 'en',
        currency: validatedData.baseCurrency || 'USD',
        timezone: validatedData.timezone || 'UTC',
      },
    })

    // Create a default account for the user
    await db.account.create({
      data: {
        userId: user.id,
        name: 'Default Account',
        accountType: 'Cash',
        baseCurrency: validatedData.baseCurrency || 'USD',
        startingCapital: 0,
        currentCapital: 0,
      },
    })

    const token = await generateToken(user.id, user.email)

    const ipAddress = req.ip || req.headers['x-forwarded-for'] || 'unknown'
    const userAgent = req.headers['user-agent'] || 'unknown'

    const session = await db.session.create({
      data: {
        userId: user.id,
        sessionToken: token,
        ipAddress: Array.isArray(ipAddress) ? ipAddress[0] : ipAddress,
        userAgent,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    })

    await db.auditLog.create({
      data: {
        userId: user.id,
        action: 'SIGNUP',
        ipAddress: Array.isArray(ipAddress) ? ipAddress[0] : ipAddress,
        userAgent,
        success: true,
      },
    })

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        experienceLevel: user.experienceLevel,
        baseCurrency: user.baseCurrency,
        timezone: user.timezone,
      },
      session: {
        id: session.id,
        expiresAt: session.expiresAt,
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: error.issues })
    }
    if (error && typeof error === 'object' && 'code' in error && (error as { code: string }).code === 'P2002') {
      return res.status(400).json({ error: 'User with this email already exists' })
    }
    console.error('Signup error:', error)
    const errorMessage = error instanceof Error ? error.message : 'Failed to create user'
    res.status(500).json({ error: errorMessage })
  }
})

/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     summary: Get current user
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User information
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 user:
 *                   $ref: '#/components/schemas/User'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/me', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const user = await db.user.findUnique({
      where: { id: req.userId },
      select: {
        id: true,
        email: true,
        name: true,
        experienceLevel: true,
        baseCurrency: true,
        timezone: true,
        brokers: true,
        riskPreference: true,
        createdAt: true,
        preferences: {
          select: {
            theme: true,
            language: true,
            currency: true,
            notificationsEnabled: true,
            tradeAlertsEnabled: true,
          },
        },
      },
    })

    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }

    res.json({ user })
  } catch (error) {
    console.error('Get user error:', error)
    res.status(500).json({ error: 'Failed to get user' })
  }
})

/**
 * @swagger
 * /api/auth/logout:
 *   post:
 *     summary: User logout
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Logout successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.post('/logout', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '')

    if (token) {
      // Delete the session from database
      await db.session.deleteMany({
        where: { sessionToken: token },
      })

      // Log the logout action
      await db.auditLog.create({
        data: {
          userId: req.userId,
          action: 'LOGOUT',
          ipAddress: (req.ip || req.headers['x-forwarded-for'] || 'unknown') as string,
          userAgent: req.headers['user-agent'] || 'unknown',
          success: true,
        },
      })
    }

    res.json({ message: 'Logout successful' })
  } catch (error) {
    console.error('Logout error:', error)
    res.status(500).json({ error: 'Logout failed' })
  }
})

export default router

