import { Router, Response } from 'express'
import { db } from '../lib/db'
import { AuthRequest } from '../middleware/auth'

const router = Router()

/**
 * @swagger
 * /api/strategies:
 *   get:
 *     summary: Get all strategies
 *     tags: [Strategies]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of strategies
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 strategies:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Strategy'
 */
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const strategies = await db.strategy.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: { trades: true },
        },
      },
    })

    res.json({ strategies })
  } catch (error) {
    console.error('Error fetching strategies:', error)
    res.status(500).json({ error: 'Failed to fetch strategies' })
  }
})

/**
 * @swagger
 * /api/strategies:
 *   post:
 *     summary: Create a new strategy
 *     tags: [Strategies]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - market
 *               - timeframe
 *             properties:
 *               name:
 *                 type: string
 *               market:
 *                 type: string
 *               timeframe:
 *                 type: string
 *               entryRules:
 *                 type: string
 *               exitRules:
 *                 type: string
 *     responses:
 *       201:
 *         description: Strategy created successfully
 */
router.post('/', async (req: AuthRequest, res: Response) => {
  try {
    const strategy = await db.strategy.create({
      data: {
        userId: req.userId!,
        name: req.body.name,
        market: req.body.market,
        timeframe: req.body.timeframe,
        entryRules: req.body.entryRules,
        exitRules: req.body.exitRules,
        riskModel: req.body.riskModel,
        validMarketConditions: req.body.validMarketConditions,
        ruleChecklist: req.body.ruleChecklist,
        isActive: req.body.isActive ?? true,
      },
    })

    res.status(201).json({ strategy })
  } catch (error) {
    console.error('Error creating strategy:', error)
    res.status(500).json({ error: 'Failed to create strategy' })
  }
})

/**
 * @swagger
 * /api/strategies/{id}:
 *   get:
 *     summary: Get strategy by ID
 *     tags: [Strategies]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Strategy details
 *       404:
 *         description: Strategy not found
 */
router.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const strategy = await db.strategy.findUnique({
      where: { id: req.params.id, userId: req.userId },
      include: {
        trades: {
          orderBy: { openedAt: 'desc' },
          take: 10,
          include: {
            instrument: true,
          },
        },
        _count: {
          select: { trades: true },
        },
      },
    })

    if (!strategy) {
      return res.status(404).json({ error: 'Strategy not found' })
    }

    res.json({ strategy })
  } catch (error) {
    console.error('Error fetching strategy:', error)
    res.status(500).json({ error: 'Failed to fetch strategy' })
  }
})

/**
 * @swagger
 * /api/strategies/{id}:
 *   patch:
 *     summary: Update strategy
 *     tags: [Strategies]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Strategy updated
 */
router.patch('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const strategy = await db.strategy.update({
      where: { id: req.params.id, userId: req.userId },
      data: {
        ...(req.body.name !== undefined && { name: req.body.name }),
        ...(req.body.market !== undefined && { market: req.body.market }),
        ...(req.body.timeframe !== undefined && { timeframe: req.body.timeframe }),
        ...(req.body.entryRules !== undefined && { entryRules: req.body.entryRules }),
        ...(req.body.exitRules !== undefined && { exitRules: req.body.exitRules }),
        ...(req.body.riskModel !== undefined && { riskModel: req.body.riskModel }),
        ...(req.body.validMarketConditions !== undefined && { validMarketConditions: req.body.validMarketConditions }),
        ...(req.body.ruleChecklist !== undefined && { ruleChecklist: req.body.ruleChecklist }),
        ...(req.body.isActive !== undefined && { isActive: req.body.isActive }),
      },
    })

    res.json({ strategy })
  } catch (error) {
    console.error('Error updating strategy:', error)
    res.status(500).json({ error: 'Failed to update strategy' })
  }
})

/**
 * @swagger
 * /api/strategies/{id}:
 *   delete:
 *     summary: Delete strategy
 *     tags: [Strategies]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Strategy deleted
 */
router.delete('/:id', async (req: AuthRequest, res: Response) => {
  try {
    await db.strategy.delete({
      where: { id: req.params.id, userId: req.userId },
    })

    res.json({ success: true })
  } catch (error) {
    console.error('Error deleting strategy:', error)
    res.status(500).json({ error: 'Failed to delete strategy' })
  }
})

export default router

