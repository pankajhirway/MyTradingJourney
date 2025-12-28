import { Router, Response } from 'express'
import { db } from '../lib/db'
import { AuthRequest } from '../middleware/auth'

const router = Router()

/**
 * @swagger
 * /api/analytics/overview:
 *   get:
 *     summary: Get analytics overview
 *     tags: [Analytics]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Analytics overview
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 totalTrades:
 *                   type: integer
 *                 winningTrades:
 *                   type: integer
 *                 losingTrades:
 *                   type: integer
 *                 winRate:
 *                   type: number
 *                 totalPnL:
 *                   type: number
 *                 expectancy:
 *                   type: number
 *                 averageWin:
 *                   type: number
 *                 averageLoss:
 *                   type: number
 *                 profitFactor:
 *                   type: number
 */
router.get('/overview', async (req: AuthRequest, res: Response) => {
  try {
    const trades = await db.trade.findMany({
      where: {
        userId: req.userId,
        state: 'Closed',
        realizedRMultiple: {
          not: null,
        },
      },
      select: {
        realizedRMultiple: true,
      },
    })

    const totalTrades = trades.length

    if (totalTrades === 0) {
      return res.json({
        totalTrades: 0,
        winningTrades: 0,
        losingTrades: 0,
        winRate: 0,
        totalPnL: 0,
        expectancy: 0,
        averageWin: 0,
        averageLoss: 0,
        profitFactor: 0,
      })
    }

    const winningTrades = trades.filter((t: { realizedRMultiple: number | null }) => (t.realizedRMultiple || 0) > 0).length
    const losingTrades = trades.filter((t: { realizedRMultiple: number | null }) => (t.realizedRMultiple || 0) < 0).length
    const winRate = (winningTrades / totalTrades) * 100

    const winningTradesList = trades
      .filter((t: { realizedRMultiple: number | null }) => (t.realizedRMultiple || 0) > 0)
      .map((t: { realizedRMultiple: number | null }) => t.realizedRMultiple || 0)
    const losingTradesList = trades
      .filter((t: { realizedRMultiple: number | null }) => (t.realizedRMultiple || 0) < 0)
      .map((t: { realizedRMultiple: number | null }) => t.realizedRMultiple || 0)

    const totalWin = winningTradesList.reduce((sum: number, r: number) => sum + r, 0)
    const totalLoss = Math.abs(losingTradesList.reduce((sum: number, r: number) => sum + r, 0))

    const averageWin = winningTradesList.length > 0
      ? totalWin / winningTradesList.length
      : 0
    const averageLoss = losingTradesList.length > 0
      ? totalLoss / losingTradesList.length
      : 0

    const expectancy = (totalWin - totalLoss) / totalTrades
    const profitFactor = totalLoss > 0 ? totalWin / totalLoss : totalWin > 0 ? Infinity : 0

    const baseRValue = 1000
    const totalPnL = (expectancy * totalTrades) * baseRValue

    res.json({
      totalTrades,
      winningTrades,
      losingTrades,
      winRate,
      totalPnL,
      expectancy,
      averageWin,
      averageLoss,
      profitFactor: isFinite(profitFactor) ? profitFactor : 0,
    })
  } catch (error) {
    console.error('Error fetching analytics:', error)
    res.status(500).json({ error: 'Failed to fetch analytics' })
  }
})

export default router

