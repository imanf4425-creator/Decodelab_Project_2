'use strict'
require('dotenv').config()
const { Pool } = require('pg')

async function run() {
  const adminPool = new Pool({
    host: process.env.DB_HOST, port: parseInt(process.env.DB_PORT),
    database: 'postgres', user: process.env.DB_USER, password: process.env.DB_PASSWORD,
  })
  try {
    const check = await adminPool.query("SELECT 1 FROM pg_database WHERE datname='apitask'")
    if (!check.rows.length) {
      await adminPool.query('CREATE DATABASE apitask')
      console.log('✅ Database "apitask" created.')
    } else {
      console.log('ℹ️  Database "apitask" already exists.')
    }
  } finally { await adminPool.end() }

  const pool = new Pool({
    host: process.env.DB_HOST, port: parseInt(process.env.DB_PORT),
    database: 'apitask', user: process.env.DB_USER, password: process.env.DB_PASSWORD,
  })
  const client = await pool.connect()
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name       VARCHAR(100)        NOT NULL,
        email      VARCHAR(255) UNIQUE NOT NULL,
        password   VARCHAR(255)        NOT NULL,
        role       VARCHAR(20)         NOT NULL DEFAULT 'customer',
        created_at TIMESTAMPTZ         NOT NULL DEFAULT NOW()
      );
    `)
    console.log('✅ Table "users" ready.')

    await client.query(`
      CREATE TABLE IF NOT EXISTS items (
        id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name        VARCHAR(200)   NOT NULL,
        price       NUMERIC(12,2)  NOT NULL CHECK (price >= 0.01),
        category    VARCHAR(100)   NOT NULL DEFAULT 'General',
        description TEXT,
        image_url   TEXT,
        in_stock    BOOLEAN        NOT NULL DEFAULT TRUE,
        created_at  TIMESTAMPTZ    NOT NULL DEFAULT NOW()
      );
    `)
    console.log('✅ Table "items" ready.')

    await client.query(`
      CREATE TABLE IF NOT EXISTS sales (
        id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        product_id    UUID           NOT NULL REFERENCES items(id),
        customer_name VARCHAR(200)   NOT NULL,
        quantity      INTEGER        NOT NULL CHECK (quantity >= 1),
        unit_price    NUMERIC(12,2)  NOT NULL,
        total_price   NUMERIC(14,2)  NOT NULL,
        status        VARCHAR(30)    NOT NULL DEFAULT 'completed',
        created_at    TIMESTAMPTZ    NOT NULL DEFAULT NOW()
      );
    `)
    console.log('✅ Table "sales" ready.')

    console.log('\n🎉 All tables ready. Run: npm start')
  } catch (err) {
    console.error('❌ Error:', err.message)
  } finally {
    client.release()
    await pool.end()
  }
}

run()
