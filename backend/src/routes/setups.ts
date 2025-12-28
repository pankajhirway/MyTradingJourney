import { Router, Response } from 'express'
import { db } from '../lib/db'
import { AuthRequest } from '../middleware/auth'

const router = Router()

/**
 * @swagger
 * /api/setups:
 *   get:
 *     summary: Get all setups
 *     tags: [Setups]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of setups
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 setups:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       id:
 *                         type: string
 *                       name:
 *                         type: string
 *                       description:
 *                         type: string
 */
router.get('/', async (req: AuthRequest, res: Response) => {
  try {
    const setups = await db.setup.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { trades: true },
        },
      },
    })

    res.json({ setups })
  } catch (error) {
    console.error('Error fetching setups:', error)
    res.status(500).json({ error: 'Failed to fetch setups' })
  }
})

/**
 * @swagger
 * /api/setups:
 *   post:
 *     summary: Create a new setup
 *     tags: [Setups]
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
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Setup created successfully
 */
router.post('/', async (req: AuthRequest, res: Response) => {
  try {
    const setup = await db.setup.create({
      data: {
        name: req.body.name,
        description: req.body.description,
      },
    })

    res.status(201).json({ setup })
  } catch (error) {
    console.error('Error creating setup:', error)
    res.status(500).json({ error: 'Failed to create setup' })
  }
})

/**
 * @swagger
 * /api/setups/{id}:
 *   get:
 *     summary: Get setup by ID
 *     tags: [Setups]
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
 *         description: Setup details
 */
router.get('/:id', async (req: AuthRequest, res: Response) => {
  try {
    const setup = await db.setup.findUnique({
      where: { id: req.params.id },
      include: {
        _count: {
          select: { trades: true },
        },
      },
    })

    if (!setup) {
      return res.status(404).json({ error: 'Setup not found' })
    }

    res.json({ setup })
  } catch (error) {
    console.error('Error fetching setup:', error)
    res.status(500).json({ error: 'Failed to fetch setup' })
  }
})

export default router

