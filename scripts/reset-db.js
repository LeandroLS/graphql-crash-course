import { connectDB, closeDB } from '../db/connection.js'

async function resetDatabase() {
  try {
    console.log('Resetting database...')
    
    const db = await connectDB()
    
    // Drop all collections
    await db.collection('reviews').drop().catch(() => {})
    await db.collection('games').drop().catch(() => {})
    await db.collection('authors').drop().catch(() => {})
    
    console.log('✓ Database reset completed!')
    console.log('Run "npm run db:setup" to recreate collections and seed data')
  } catch (error) {
    console.error('Error resetting database:', error)
    process.exit(1)
  } finally {
    await closeDB()
  }
}

resetDatabase()