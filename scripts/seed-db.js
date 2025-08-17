import fs from 'fs'
import path from 'path'
import pool from '../db/connection.js'

async function seedDatabase() {
  try {
    console.log('Seeding database...')
    
    const seedPath = path.resolve('db/seed.sql')
    const seedData = fs.readFileSync(seedPath, 'utf8')
    await pool.query(seedData)
    
    console.log('✓ Database seeded successfully!')
  } catch (error) {
    console.error('Error seeding database:', error)
    process.exit(1)
  } finally {
    await pool.end()
  }
}

seedDatabase()