import pool from '../db/connection.js'

async function resetDatabase() {
  try {
    console.log('Resetting database...')
    
    // Drop tables in correct order (due to foreign keys)
    await pool.query('DROP TABLE IF EXISTS reviews CASCADE')
    await pool.query('DROP TABLE IF EXISTS games CASCADE')
    await pool.query('DROP TABLE IF EXISTS authors CASCADE')
    
    console.log('✓ Database reset completed!')
    console.log('Run "npm run db:setup" to recreate tables and seed data')
  } catch (error) {
    console.error('Error resetting database:', error)
    process.exit(1)
  } finally {
    await pool.end()
  }
}

resetDatabase()