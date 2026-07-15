'use strict'

const express = require('express')
const pool    = require('../config/db')
const router  = express.Router()

function validate(body) {
  const errors = []
  const { name, price } = body || {}
  if (!name || typeof name !== 'string' || name.trim().length < 1 || name.trim().length > 200)
    errors.push({ field: 'name', message: 'name must be 1–200 characters' })
  if (price === undefined || typeof price !== 'number' || !isFinite(price) || price < 0.01)
    errors.push({ field: 'price', message: 'price must be a positive number' })
  return errors
}

// GET /items
router.get('/', async (req, res) => {
  try {
    const { category } = req.query
    const q = category
      ? { text: 'SELECT * FROM items WHERE category=$1 ORDER BY created_at DESC', values: [category] }
      : { text: 'SELECT * FROM items ORDER BY created_at DESC' }
    const result = await pool.query(q)
    return res.status(200).json({ data: result.rows })
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error.' })
  }
})

// GET /items/:id
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM items WHERE id=$1', [req.params.id])
    if (!result.rows.length) return res.status(404).json({ error: `Product not found` })
    return res.status(200).json({ data: result.rows[0] })
  } catch {
    return res.status(500).json({ error: 'Internal server error.' })
  }
})

// POST /items
router.post('/', async (req, res) => {
  const body = req.body
  if (!body || Object.keys(body).length === 0)
    return res.status(400).json({ error: 'Request body is required' })
  const errors = validate(body)
  if (errors.length) return res.status(400).json({ errors })
  try {
    const result = await pool.query(
      `INSERT INTO items (name, price, category, description, image_url, in_stock)
       VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [
        body.name.trim(),
        body.price,
        body.category || 'General',
        body.description || null,
        body.image_url || null,
        body.in_stock !== false
      ]
    )
    return res.status(201).json({ data: result.rows[0] })
  } catch {
    return res.status(500).json({ error: 'Internal server error.' })
  }
})

// DELETE /items/:id
router.delete('/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM items WHERE id=$1 RETURNING id', [req.params.id])
    if (!result.rows.length) return res.status(404).json({ error: 'Product not found' })
    return res.status(200).json({ message: 'Product deleted.' })
  } catch {
    return res.status(500).json({ error: 'Internal server error.' })
  }
})

// POST /items/seed — insert Veloura brand products
router.post('/seed', async (req, res) => {
  const products = [
    { name: 'Veloura Silk Blazer',      price: 189.99, category: 'Clothing',     description: 'Premium silk blazer with a tailored fit. Perfect for formal occasions.', image_url: 'https://images.unsplash.com/photo-1594938298603-c8148c4b4ac4?w=400' },
    { name: 'Veloura Classic Tote',     price: 129.99, category: 'Accessories',  description: 'Hand-crafted leather tote bag with gold-finish hardware.', image_url: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400' },
    { name: 'Veloura Signature Perfume',price: 89.99,  category: 'Fragrance',    description: 'Floral oriental fragrance with notes of jasmine, oud, and vanilla.', image_url: 'https://images.unsplash.com/photo-1541643600914-78b084683702?w=400' },
    { name: 'Veloura Cashmere Scarf',   price: 74.99,  category: 'Accessories',  description: 'Ultra-soft 100% cashmere scarf. Available in 12 colours.', image_url: 'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=400' },
    { name: 'Veloura Linen Dress',      price: 149.99, category: 'Clothing',     description: 'Breathable linen midi dress with a relaxed, effortless silhouette.', image_url: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=400' },
    { name: 'Veloura Leather Belt',     price: 59.99,  category: 'Accessories',  description: 'Full-grain leather belt with brushed silver buckle.', image_url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400' },
    { name: 'V Satin Evening Gown',  price: 219.99, category: 'Clothing',     description: 'Elegant satin evening gown with cowl neckline and floor-length cut.', image_url: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=500' },
    { name: 'Veloura Gold Earrings',    price: 49.99,  category: 'Jewellery',    description: '18k gold-plated drop earrings with a minimalist design.', image_url: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=400' },
  ]
  try {
    let added = 0
    for (const p of products) {
      await pool.query(
        `INSERT INTO items (name,price,category,description,image_url) VALUES ($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING`,
        [p.name, p.price, p.category, p.description, p.image_url]
      ).catch(() => {})
      added++
    }
    const all = await pool.query('SELECT * FROM items ORDER BY created_at DESC')
    return res.status(201).json({ message: `${added} products seeded.`, data: all.rows })
  } catch (err) {
    return res.status(500).json({ error: 'Seed failed: ' + err.message })
  }
})

router.all('/', (req, res) => res.status(405).json({ error: `Method ${req.method} not allowed` }))
router.all('/:id', (req, res) => res.status(405).json({ error: `Method ${req.method} not allowed` }))

module.exports = router
