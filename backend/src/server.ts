import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import swaggerUi from 'swagger-ui-express'
import swaggerJsdoc from 'swagger-jsdoc'
import { swaggerOptions } from './config/swagger'
import { errorHandler } from './middleware/errorHandler'
import { authMiddleware } from './middleware/auth'

// Routes
import authRoutes from './routes/auth'
import tradesRoutes from './routes/trades'
import strategiesRoutes from './routes/strategies'
import setupsRoutes from './routes/setups'
import accountRoutes from './routes/account'
import analyticsRoutes from './routes/analytics'
import instrumentsRoutes from './routes/instruments'
import preferencesRoutes from './routes/preferences'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 4000

// Middleware
const allowedOrigins = (
  process.env.FRONTEND_URL || 'http://localhost:3000'
).split(',').map(origin => origin.trim())

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true)
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true)
    } else {
      callback(new Error('Not allowed by CORS'))
    }
  },
  credentials: true
}))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Trust proxy for accurate IP addresses
app.set('trust proxy', true)

// Swagger documentation
const swaggerSpec = swaggerJsdoc(swaggerOptions)
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec))

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// API Routes
app.use('/api/auth', authRoutes)
app.use('/api/trades', authMiddleware, tradesRoutes)
app.use('/api/strategies', authMiddleware, strategiesRoutes)
app.use('/api/setups', authMiddleware, setupsRoutes)
app.use('/api/account', authMiddleware, accountRoutes)
app.use('/api/analytics', authMiddleware, analyticsRoutes)
app.use('/api/instruments', authMiddleware, instrumentsRoutes)
app.use('/api/preferences', authMiddleware, preferencesRoutes)

// Error handling
app.use(errorHandler)

// Start server
const server = app.listen(PORT, () => {
  console.log(`🚀 Backend server running on http://localhost:${PORT}`)
  console.log(`📚 API Documentation available at http://localhost:${PORT}/api-docs`)
})

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server')
  server.close(() => {
    console.log('HTTP server closed')
    process.exit(0)
  })
})

export default app

