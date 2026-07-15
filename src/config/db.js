'use strict'

require('dotenv').config()
const { Pool } = require('pg')

if (!process.env.DB_PASSWORD) {
  console.warn('\n⚠️  WARNING: No .env file found.')
  console.warn('   Copy .env.example to .env and fill in your PostgreSQL credentials.')
  console.warn('   Run: cp .env.example .env\n')
}

// PostgreSQL connection pool — uses .env values, falls back to defaults
const pool = new Pool({
  host:     process.env.DB_HOST     || 'localhost',
  port:     parseInt(process.env.DB_PORT) || 5432,
  database: process.env.DB_NAME     || 'apitask',
  user:     process.env.DB_USER     || 'postgres',
  password: process.env.DB_PASSWORD || '',
})

pool.on('error', (err) => {
  console.error('❌ PostgreSQL pool error:', err.message)
})

module.exports = pool
