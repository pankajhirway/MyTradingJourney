import { Router, Response } from 'express'
import { db } from '../lib/db'
import { AuthRequest } from '../middleware/auth'

const router = Router()

/**
 * @swagger
 * /api/instruments:
 *   get:
 *     summary: Get all instruments
 *     tags: [Instruments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of instruments
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 instruments:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                       symbol:
 *                         type: string
 *                       exchange:
 *                         type: string
 *                       instrumentType:
 *                         type: string
 *                       currency:
 *                         type: string
 */
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const instruments = await db.instrument.findMany({
      orderBy: [{ symbol: 'asc' }],
    })

    res.json({ instruments })
  } catch (error) {
    console.error('Error fetching instruments:', error)
    res.status(500).json({ error: 'Failed to fetch instruments' })
  }
})

/**
 * @swagger
 * /api/instruments/seed:
 *   post:
 *     summary: Seed default instruments
 *     tags: [Instruments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Instruments seeded successfully
 */
router.post('/seed', async (req: AuthRequest, res: Response) => {
  try {
    // Check if instruments already exist
    const existingCount = await db.instrument.count()
    if (existingCount > 0) {
      return res.json({ message: 'Instruments already exist', count: existingCount })
    }

    const instruments = await db.instrument.createMany({
      data: [
        // US Stocks
        { symbol: 'AAPL', exchange: 'NASDAQ', instrumentType: 'Equity', tickSize: 0.01, lotSize: 1, currency: 'USD' },
        { symbol: 'SPY', exchange: 'NYSE', instrumentType: 'Equity', tickSize: 0.01, lotSize: 1, currency: 'USD' },
        { symbol: 'TSLA', exchange: 'NASDAQ', instrumentType: 'Equity', tickSize: 0.01, lotSize: 1, currency: 'USD' },
        { symbol: 'NVDA', exchange: 'NASDAQ', instrumentType: 'Equity', tickSize: 0.01, lotSize: 1, currency: 'USD' },
        { symbol: 'MSFT', exchange: 'NASDAQ', instrumentType: 'Equity', tickSize: 0.01, lotSize: 1, currency: 'USD' },
        // Futures
        { symbol: 'ES', exchange: 'CME', instrumentType: 'Future', tickSize: 0.25, lotSize: 1, currency: 'USD', contractMultiplier: 50 },
        { symbol: 'NQ', exchange: 'CME', instrumentType: 'Future', tickSize: 0.25, lotSize: 1, currency: 'USD', contractMultiplier: 20 },
        { symbol: 'YM', exchange: 'CBOT', instrumentType: 'Future', tickSize: 1, lotSize: 1, currency: 'USD', contractMultiplier: 5 },
        // Forex
        { symbol: 'EUR/USD', exchange: 'FOREX', instrumentType: 'Forex', tickSize: 0.0001, lotSize: 100000, currency: 'USD' },
        { symbol: 'GBP/USD', exchange: 'FOREX', instrumentType: 'Forex', tickSize: 0.0001, lotSize: 100000, currency: 'USD' },
        { symbol: 'USD/JPY', exchange: 'FOREX', instrumentType: 'Forex', tickSize: 0.01, lotSize: 100000, currency: 'USD' },
        // Crypto
        { symbol: 'BTC/USD', exchange: 'CRYPTO', instrumentType: 'Crypto', tickSize: 0.01, lotSize: 1, currency: 'USD' },
        { symbol: 'ETH/USD', exchange: 'CRYPTO', instrumentType: 'Crypto', tickSize: 0.01, lotSize: 1, currency: 'USD' },
        // Indian Stocks
        { symbol: 'NIFTY', exchange: 'NSE', instrumentType: 'Equity', tickSize: 0.05, lotSize: 50, currency: 'INR' },
        { symbol: 'BANKNIFTY', exchange: 'NSE', instrumentType: 'Equity', tickSize: 0.05, lotSize: 15, currency: 'INR' },
        { symbol: 'RELIANCE', exchange: 'NSE', instrumentType: 'Equity', tickSize: 0.05, lotSize: 1, currency: 'INR' },
        { symbol: 'TCS', exchange: 'NSE', instrumentType: 'Equity', tickSize: 0.05, lotSize: 1, currency: 'INR' },
      ],
    })

    res.status(201).json({ message: 'Instruments seeded successfully', count: instruments.count })
  } catch (error) {
    console.error('Error seeding instruments:', error)
    res.status(500).json({ error: 'Failed to seed instruments' })
  }
})

export default router
