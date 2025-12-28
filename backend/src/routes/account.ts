import { Router, Response } from 'express'
import { db } from '../lib/db'
import { AuthRequest } from '../middleware/auth'

const router = Router()

/**
 * @swagger
 * /api/account/default:
 *   get:
 *     summary: Get default account
 *     tags: [Account]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Account details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                 name:
 *                   type: string
 *                 baseCurrency:
 *                   type: string
 *                 startingCapital:
 *                   type: number
 *                 currentCapital:
 *                   type: number
 *       404:
 *         description: Account not found
 */
router.get('/default', async (req: AuthRequest, res: Response) => {
  try {
    const account = await db.account.findFirst({
      where: { userId: req.userId },
      include: {
        trades: true,
        capitalEvents: true,
      },
    })

    if (!account) {
      return res.status(404).json({ error: 'No account found' })
    }

    res.json(account)
  } catch (error) {
    console.error('Error fetching account:', error)
    res.status(500).json({ error: 'Failed to fetch account' })
  }
})

export default router

