import { Router, Response } from 'express'
import { z } from 'zod'
import { db } from '../lib/db'
import { authMiddleware, AuthRequest } from '../middleware/auth'

const router = Router()

// Validation schemas for updating user profile
const updateUserProfileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').optional(),
  experienceLevel: z.enum(['beginner', 'intermediate', 'advanced', 'professional']).optional(),
  baseCurrency: z.string().min(3).max(3).optional(),
  timezone: z.string().optional(),
  riskPreference: z.enum(['conservative', 'moderate', 'aggressive']).optional(),
  preferredMarkets: z.array(z.string()).optional(),
  brokers: z.array(z.string()).optional(),
})

// Validation schemas for updating user preferences
const updateUserPreferencesSchema = z.object({
  theme: z.enum(['light', 'dark', 'system']).optional(),
  language: z.string().optional(),
  currency: z.string().min(3).max(3).optional(),
  dateFormat: z.enum(['MM/DD/YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD']).optional(),
  timeFormat: z.enum(['12h', '24h']).optional(),
  notificationsEnabled: z.boolean().optional(),
  emailNotifications: z.boolean().optional(),
  tradeAlertsEnabled: z.boolean().optional(),
  dailyDigest: z.boolean().optional(),
  weeklyReviewReminder: z.boolean().optional(),
  timezone: z.string().optional(),
})

/**
 * @swagger
 * /api/preferences:
 *   get:
 *     summary: Get user profile and preferences
 *     tags: [Preferences]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User profile and preferences retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 profile:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                     email:
 *                       type: string
 *                     name:
 *                       type: string
 *                     experienceLevel:
 *                       type: string
 *                       enum: [beginner, intermediate, advanced, professional]
 *                     baseCurrency:
 *                       type: string
 *                     timezone:
 *                       type: string
 *                     riskPreference:
 *                       type: string
 *                       enum: [conservative, moderate, aggressive]
 *                     preferredMarkets:
 *                       type: array
 *                       items:
 *                         type: string
 *                     brokers:
 *                       type: array
 *                       items:
 *                         type: string
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                 preferences:
 *                   type: object
 *                   properties:
 *                     id:
 *                       type: string
 *                     theme:
 *                       type: string
 *                       enum: [light, dark, system]
 *                     language:
 *                       type: string
 *                     currency:
 *                       type: string
 *                     dateFormat:
 *                       type: string
 *                     timeFormat:
 *                       type: string
 *                     notificationsEnabled:
 *                       type: boolean
 *                     emailNotifications:
 *                       type: boolean
 *                     tradeAlertsEnabled:
 *                       type: boolean
 *                     dailyDigest:
 *                       type: boolean
 *                     weeklyReviewReminder:
 *                       type: boolean
 *                     timezone:
 *                       type: string
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: User or preferences not found
 */
router.get('/', authMiddleware, async (req: AuthRequest, res: Response) => {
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
        riskPreference: true,
        preferredMarkets: true,
        brokers: true,
        createdAt: true,
        preferences: {
          select: {
            id: true,
            theme: true,
            language: true,
            currency: true,
            dateFormat: true,
            timeFormat: true,
            notificationsEnabled: true,
            emailNotifications: true,
            tradeAlertsEnabled: true,
            dailyDigest: true,
            weeklyReviewReminder: true,
            timezone: true,
          },
        },
      },
    })

    if (!user) {
      return res.status(404).json({ error: 'User not found' })
    }

    // Parse JSON fields
    const profile = {
      ...user,
      preferredMarkets: user.preferredMarkets ? JSON.parse(user.preferredMarkets as string) : [],
      brokers: user.brokers ? JSON.parse(user.brokers as string) : [],
    }

    res.json({
      profile,
      preferences: user.preferences,
    })
  } catch (error) {
    console.error('Get preferences error:', error)
    res.status(500).json({ error: 'Failed to get preferences' })
  }
})

/**
 * @swagger
 * /api/preferences/profile:
 *   put:
 *     summary: Update user profile
 *     tags: [Preferences]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 minLength: 2
 *               experienceLevel:
 *                 type: string
 *                 enum: [beginner, intermediate, advanced, professional]
 *               baseCurrency:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 3
 *               timezone:
 *                 type: string
 *               riskPreference:
 *                 type: string
 *                 enum: [conservative, moderate, aggressive]
 *               preferredMarkets:
 *                 type: array
 *                 items:
 *                   type: string
 *               brokers:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
router.put('/profile', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const validatedData = updateUserProfileSchema.parse(req.body)

    // Convert arrays to JSON strings for Prisma
    const updateData: Record<string, any> = {}
    if (validatedData.name !== undefined) updateData.name = validatedData.name
    if (validatedData.experienceLevel !== undefined) updateData.experienceLevel = validatedData.experienceLevel
    if (validatedData.baseCurrency !== undefined) updateData.baseCurrency = validatedData.baseCurrency
    if (validatedData.timezone !== undefined) updateData.timezone = validatedData.timezone
    if (validatedData.riskPreference !== undefined) updateData.riskPreference = validatedData.riskPreference
    if (validatedData.preferredMarkets !== undefined) updateData.preferredMarkets = JSON.stringify(validatedData.preferredMarkets)
    if (validatedData.brokers !== undefined) updateData.brokers = JSON.stringify(validatedData.brokers)

    const user = await db.user.update({
      where: { id: req.userId },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        experienceLevel: true,
        baseCurrency: true,
        timezone: true,
        riskPreference: true,
        preferredMarkets: true,
        brokers: true,
      },
    })

    res.json({
      message: 'Profile updated successfully',
      profile: {
        ...user,
        preferredMarkets: user.preferredMarkets ? JSON.parse(user.preferredMarkets as string) : [],
        brokers: user.brokers ? JSON.parse(user.brokers as string) : [],
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: error.issues })
    }
    console.error('Update profile error:', error)
    res.status(500).json({ error: 'Failed to update profile' })
  }
})

/**
 * @swagger
 * /api/preferences/settings:
 *   put:
 *     summary: Update user preferences
 *     tags: [Preferences]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               theme:
 *                 type: string
 *                 enum: [light, dark, system]
 *               language:
 *                 type: string
 *               currency:
 *                 type: string
 *                 minLength: 3
 *                 maxLength: 3
 *               dateFormat:
 *                 type: string
 *                 enum: [MM/DD/YYYY, DD/MM/YYYY, YYYY-MM-DD]
 *               timeFormat:
 *                 type: string
 *                 enum: [12h, 24h]
 *               notificationsEnabled:
 *                 type: boolean
 *               emailNotifications:
 *                 type: boolean
 *               tradeAlertsEnabled:
 *                 type: boolean
 *               dailyDigest:
 *                 type: boolean
 *               weeklyReviewReminder:
 *                 type: boolean
 *               timezone:
 *                 type: string
 *     responses:
 *       200:
 *         description: Preferences updated successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
router.put('/settings', authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const validatedData = updateUserPreferencesSchema.parse(req.body)

    const preferences = await db.userPreference.update({
      where: { userId: req.userId },
      data: validatedData,
    })

    res.json({
      message: 'Preferences updated successfully',
      preferences,
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: error.issues })
    }
    console.error('Update preferences error:', error)
    res.status(500).json({ error: 'Failed to update preferences' })
  }
})

export default router
