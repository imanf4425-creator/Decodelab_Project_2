'use strict'
require('dotenv').config()
const { Pool } = require('pg')

const pool = new Pool({
  host: process.env.DB_HOST, port: parseInt(process.env.DB_PORT),
  database: 'apitask', user: process.env.DB_USER, password: process.env.DB_PASSWORD,
})

const products = [
  { name: 'V Silk Blazer',        price: 189.99, category: 'Clothing',    description: 'Premium silk blazer with a tailored fit. Perfect for formal and semi-formal occasions.', image_url: 'https://images.unsplash.com/photo-1594938298603-c8148c4b4ac4?w=500&q=80' },
  { name: 'V Classic Tote',       price: 129.99, category: 'Accessories', description: 'Hand-crafted full-grain leather tote with brushed gold hardware. Fits a 13" laptop.', image_url: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=500&q=80' },
  { name: 'V Signature Perfume',  price: 89.99,  category: 'Fragrance',   description: 'Floral oriental fragrance. Top notes: bergamot & rose. Base: oud & vanilla. 50ml.', image_url: 'https://images.unsplash.com/photo-1541643600914-78b084683702?w=500&q=80' },
  { name: 'V Cashmere Scarf',     price: 74.99,  category: 'Accessories', description: '100% pure cashmere. Lightweight yet warm. Available in 12 seasonal colours.', image_url: 'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=500&q=80' },
  { name: 'V Linen Midi Dress',   price: 149.99, category: 'Clothing',    description: 'Breathable linen midi dress with relaxed silhouette. Machine washable. Sizes XS–XL.', image_url: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=500&q=80' },
  { name: 'V Leather Belt',       price: 59.99,  category: 'Accessories', description: 'Full-grain leather belt with brushed silver buckle. Sizes 28–40.', image_url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&q=80' },
  { name: 'V Satin Evening Gown',  price: 219.99, category: 'Clothing',    description: 'Elegant satin evening gown with a cowl neckline and floor-length cut. Sizes XS–XL.', image_url: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=500&q=80' },
  { name: 'V Gold Drop Earrings', price: 49.99,  category: 'Jewellery',   description: '18k gold-plated minimalist drop earrings. Hypoallergenic. Comes in V gift box.', image_url: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?w=500&q=80' },
  { name: 'V Wool Coat',          price: 299.99, category: 'Clothing',    description: 'Double-faced wool coat with hidden button closure. Unlined for versatility.', image_url: 'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=500&q=80' },
  { name: 'V Sunglasses',         price: 119.99, category: 'Accessories', description: 'Acetate frame sunglasses with polarised UV400 lenses. Includes V hard case.', image_url: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=500&q=80' },
  { name: 'V Silver Necklace',    price: 79.99,  category: 'Jewellery',   description: 'Sterling silver pendant necklace with V monogram charm. 45cm chain.', image_url: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?w=500&q=80' },
  { name: 'V Body Lotion',        price: 39.99,  category: 'Beauty',      description: 'Nourishing body lotion with shea butter and argan oil. 200ml. Vegan & cruelty-free.', image_url: 'https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=500&q=80' },
]

async function seed() {
  const client = await pool.connect()
  try {
    // Check if already seeded
    const existing = await client.query('SELECT COUNT(*) FROM items')
    if (parseInt(existing.rows[0].count) >= products.length) {
      console.log(`ℹ️  Already have ${existing.rows[0].count} products. Skipping seed.`)
      return
    }
    let added = 0
    for (const p of products) {
      try {
        await client.query(
          'INSERT INTO items (name,price,category,description,image_url) VALUES ($1,$2,$3,$4,$5)',
          [p.name, p.price, p.category, p.description, p.image_url]
        )
        added++
        console.log(`  ✅ Added: ${p.name}`)
      } catch (e) {
        console.log(`  ⚠️  Skipped: ${p.name} (${e.message})`)
      }
    }
    console.log(`\n🎉 Seeded ${added} V brand products into PostgreSQL.`)
  } finally {
    client.release()
    await pool.end()
  }
}

seed().catch(console.error)
