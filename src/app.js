'use strict'

require('dotenv').config()
const express  = require('express')
const cors     = require('cors')

const errorHandler        = require('./middleware/errorHandler')
const validateContentType = require('./middleware/validateContentType')
const authRouter  = require('./routes/auth')
const usersRouter = require('./routes/users')
const itemsRouter = require('./routes/items')
const salesRouter = require('./routes/sales')

function createApp() {
  const app = express()

  // Allow React frontend (port 5173/5174) to call this API
  app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:5174'], credentials: true }))

  app.use(express.json())
  app.use(validateContentType)

  // Health check
  app.get('/health', (req, res) => res.status(200).json({ status: 'ok' }))

  // API routes — all real data from PostgreSQL
  app.use('/auth',  authRouter)
  app.use('/users', usersRouter)
  app.use('/items', itemsRouter)
  app.use('/sales', salesRouter)

  // 404 fallback
  app.use((req, res) => res.status(404).json({ error: `Cannot ${req.method} ${req.path}` }))

  // Global error handler
  app.use(errorHandler)

  return app
}

module.exports = { createApp }
