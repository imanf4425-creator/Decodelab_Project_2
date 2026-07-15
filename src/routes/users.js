'use strict'

const express = require('express')
const pool    = require('../config/db')

const router = express.Router()

// GET /users — list all (hide password)
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, email, created_at FROM users ORDER BY created_at DESC'
    )
    return res.status(200).json({ data: result.rows })
  } catch {
    return res.status(200).json({ data: [] }) // graceful fallback if DB not connected
  }
})

// GET /users/:id
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, email, created_at FROM users WHERE id = $1',
      [req.params.id]
    )
    if (result.rows.length === 0)
      return res.status(404).json({ error: `User ${req.params.id} not found` })
    return res.status(200).json({ data: result.rows[0] })
  } catch {
    return res.status(500).json({ error: 'Internal server error.' })
  }
})

// POST /users — kept for backwards compatibility (no password)
router.post('/', async (req, res) => {
  const { name, email } = req.body || {}
  if (!name || !email)
    return res.status(400).json({ errors: [{ field: 'name', message: 'name and email are required' }] })
  try {
    const exists = await pool.query('SELECT id FROM users WHERE email = $1', [email])
    if (exists.rows.length) return res.status(400).json({ error: 'email is already registered' })
    const result = await pool.query(
      "INSERT INTO users (name, email, password) VALUES ($1, $2, 'no-password') RETURNING id, name, email",
      [name, email]
    )
    return res.status(201).json({ data: result.rows[0] })
  } catch {
    return res.status(500).json({ error: 'Internal server error.' })
  }
})

router.all('/', (req, res) => res.status(405).json({ error: `Method ${req.method} not allowed` }))
router.all('/:id', (req, res) => res.status(405).json({ error: `Method ${req.method} not allowed` }))

module.exports = router
