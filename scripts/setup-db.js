import fs from 'fs'
import path from 'path'
import pool from '../db/connection.js'
import { checkIfTablesEmpty } from '../db/queries.js'

async function setupDatabase() {
  try {
    console.log('Setting up database...')
    
    // Read and execute schema
    const schemaPath = path.resolve('db/schema.sql')
    const schema = fs.readFileSync(schemaPath, 'utf8')
    await pool.query(schema)
    console.log('✓ Database schema created')
    
    // Check if tables are empty and seed if needed
    const isEmpty = await checkIfTablesEmpty()
    if (isEmpty) {
      console.log('Database is empty, seeding with initial data...')
      const seedPath = path.resolve('db/seed.sql')
      const seedData = fs.readFileSync(seedPath, 'utf8')
      await pool.query(seedData)
      console.log('✓ Database seeded with initial data')
    } else {
      console.log('✓ Database already contains data, skipping seed')
    }
    
    console.log('Database setup completed successfully!')
  } catch (error) {
    console.error('Error setting up database:', error)
    process.exit(1)
  } finally {
    await pool.end()
  }
}

setupDatabase()