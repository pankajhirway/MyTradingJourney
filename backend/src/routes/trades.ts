import { Router, Response } from 'express'
import { db } from '../lib/db'
import { AuthRequest } from '../middleware/auth'

const router = Router()

/**
 * @swagger
 * /api/trades:
 *   get:
 *     summary: Get all trades
 *     tags: [Trades]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *       - in: query
 *         name: offset
 *         schema:
 *           type: integer
 *           default: 0
 *     responses:
 *       200:
 *         description: List of trades
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 trades:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Trade'
 */
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 10
    const offset = parseInt(req.query.offset as string) || 0

    const trades = await db.trade.findMany({
      take: limit,
      skip: offset,
      orderBy: { openedAt: 'desc' },
      include: {
        instrument: true,
        strategy: true,
        entries: true,
        exits: true,
        setups: {
          include: {
            setup: true,
          },
        },
      },
    })

    res.json({ trades })
  } catch (error) {
    console.error('Error fetching trades:', error)
    res.status(500).json({ error: 'Failed to fetch trades' })
  }
})

/**
 * @swagger
 * /api/trades:
 *   post:
 *     summary: Create a new trade
 *     tags: [Trades]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - instrumentId
 *               - direction
 *             properties:
 *               strategyId:
 *                 type: string
 *               instrumentId:
 *                 type: string
 *               direction:
 *                 type: string
 *                 enum: [Long, Short]
 *               thesis:
 *                 type: string
 *               plannedEntryPrice:
 *                 type: number
 *               quantity:
 *                 type: number
 *     responses:
 *       201:
 *         description: Trade created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 trade:
 *                   $ref: '#/components/schemas/Trade'
 */
router.post('/', async (req: AuthRequest, res: Response) => {
  try {
    console.log('Creating trade with body:', JSON.stringify(req.body, null, 2))

    const {
      strategyId,
      instrumentId,
      direction,
      thesis,
      marketContext,
      bias,
      plannedRR,
      invalidationConditions,
      emotionalStatePlan,
      plannedEntryPrice,
      orderType,
      quantity,
      entryNotes,
      plannedRisk,
      accountRiskPercent,
      initialStopLoss,
      selectedSetups,
    } = req.body

    // Verify instrument exists
    if (instrumentId) {
      const instrument = await db.instrument.findUnique({
        where: { id: instrumentId },
      })
      console.log('Instrument lookup for ID', instrumentId, ':', instrument)
      if (!instrument) {
        return res.status(400).json({ error: `Instrument with ID ${instrumentId} not found` })
      }
    }

    const account = await db.account.findFirst({
      where: { userId: req.userId },
    })

    if (!account) {
      return res.status(404).json({ error: 'No account found' })
    }

    const trade = await db.trade.create({
      data: {
        accountId: account.id,
        userId: account.userId || null,
        strategyId: strategyId || null,
        instrumentId,
        direction,
        state: 'Planned',
        thesis,
        marketContext,
        bias,
        plannedRR,
        invalidationConditions,
        emotionalStatePlan,
        plannedRisk,
        accountRiskPercent,
        initialStopLoss,
        plannedRMultiple: plannedRR,
        plannedAt: new Date(),
        entries: {
          create: {
            plannedEntryPrice,
            actualEntryPrice: plannedEntryPrice,
            orderType,
            quantity,
            entryTimestamp: new Date(),
            entryNotes,
          },
        },
        setups: {
          create: (selectedSetups || []).map((setupId: string) => ({
            setupId,
          })),
        },
      },
      include: {
        instrument: true,
        strategy: true,
        entries: true,
        setups: {
          include: {
            setup: true,
          },
        },
      },
    })

    res.status(201).json({ trade })
  } catch (error) {
    console.error('Error creating trade:', error)
    res.status(500).json({ error: 'Failed to create trade' })
  }
})

export default router

