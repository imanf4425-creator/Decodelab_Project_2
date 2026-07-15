'use strict'

const express = require('express')
const pool    = require('../config/db')

const router = express.Router()

// GET /sales — all sales with product name joined
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT s.id, s.customer_name, s.quantity, s.unit_price, s.total_price,
             s.created_at, i.name AS product_name, s.product_id
      FROM   sales s
      LEFT JOIN items i ON s.product_id = i.id
      ORDER BY s.created_at DESC
    `)
    return res.status(200).json({ data: result.rows })
  } catch (err) {
    console.error('GET /sales error:', err.message)
    return res.status(500).json({ error: 'Internal server error.' })
  }
})

// POST /sales — record a new sale
router.post('/', async (req, res) => {
  const { product_id, quantity, customer_name } = req.body || {}

  if (!product_id)    return res.status(400).json({ error: 'product_id is required.' })
  if (!customer_name) return res.status(400).json({ error: 'customer_name is required.' })
  if (!quantity || quantity < 1) return res.status(400).json({ error: 'quantity must be at least 1.' })

  try {
    // Get product price
    const product = await pool.query('SELECT id, name, price FROM items WHERE id = $1', [product_id])
    if (product.rows.length === 0) {
      return res.status(404).json({ error: `Product ${product_id} not found.` })
    }

    const unit_price  = product.rows[0].price
    const total_price = unit_price * parseInt(quantity)

    const result = await pool.query(`
      INSERT INTO sales (product_id, quantity, unit_price, total_price, customer_name)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `, [product_id, parseInt(quantity), unit_price, total_price, customer_name.trim()])

    return res.status(201).json({
      message: 'Sale recorded successfully.',
      data: { ...result.rows[0], product_name: product.rows[0].name }
    })
  } catch (err) {
    console.error('POST /sales error:', err.message)
    return res.status(500).json({ error: 'Internal server error.' })
  }
})

module.exports = router
