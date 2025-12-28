import { SwaggerDefinition } from 'swagger-jsdoc'

export const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Trading Journal API',
      version: '1.0.0',
      description: 'RESTful API for Trading Journal Application',
      contact: {
        name: 'API Support',
        email: 'support@tradingjournal.com'
      }
    },
    servers: [
      {
        url: 'http://localhost:4000',
        description: 'Development server'
      },
      {
        url: 'http://localhost:4000',
        description: 'Production server'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            error: {
              type: 'string',
              description: 'Error message'
            },
            details: {
              type: 'object',
              description: 'Additional error details'
            }
          }
        },
        User: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            email: { type: 'string', format: 'email' },
            name: { type: 'string' },
            experienceLevel: { type: 'string', enum: ['beginner', 'intermediate', 'advanced', 'professional'] },
            baseCurrency: { type: 'string' },
            timezone: { type: 'string' },
            riskPreference: { type: 'string', enum: ['conservative', 'moderate', 'aggressive'] },
            createdAt: { type: 'string', format: 'date-time' }
          }
        },
        Trade: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            accountId: { type: 'string', format: 'uuid' },
            strategyId: { type: 'string', format: 'uuid' },
            instrumentId: { type: 'string', format: 'uuid' },
            state: { type: 'string', enum: ['Planned', 'Open', 'PartiallyClosed', 'Closed', 'Cancelled', 'Invalidated'] },
            direction: { type: 'string', enum: ['Long', 'Short'] },
            thesis: { type: 'string' },
            plannedRR: { type: 'number' },
            realizedRMultiple: { type: 'number' },
            openedAt: { type: 'string', format: 'date-time' },
            closedAt: { type: 'string', format: 'date-time' }
          }
        },
        Strategy: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            userId: { type: 'string', format: 'uuid' },
            name: { type: 'string' },
            market: { type: 'string' },
            timeframe: { type: 'string' },
            entryRules: { type: 'string' },
            exitRules: { type: 'string' },
            isActive: { type: 'boolean' },
            createdAt: { type: 'string', format: 'date-time' }
          }
        }
      },
      responses: {
        UnauthorizedError: {
          description: 'Unauthorized',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              }
            }
          }
        },
        BadRequestError: {
          description: 'Bad Request',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              }
            }
          }
        },
        NotFoundError: {
          description: 'Not Found',
          content: {
            'application/json': {
              schema: {
                $ref: '#/components/schemas/Error'
              }
            }
          }
        }
      }
    },
    tags: [
      { name: 'Auth', description: 'Authentication endpoints' },
      { name: 'Trades', description: 'Trade management endpoints' },
      { name: 'Strategies', description: 'Trading strategy endpoints' },
      { name: 'Setups', description: 'Trade setup/pattern endpoints' },
      { name: 'Account', description: 'Account management endpoints' },
      { name: 'Analytics', description: 'Analytics and metrics endpoints' }
    ]
  },
  apis: ['./src/routes/**/*.ts', './src/server.ts']
}
