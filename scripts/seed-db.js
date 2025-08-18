import fs from 'fs'
import path from 'path'
import { connectDB, closeDB } from '../db/connection.js'

async function seedDatabase() {
  try {
    console.log('Seeding database...')
    
    const db = await connectDB()
    
    // Clear existing data
    await db.collection('reviews').deleteMany({})
    await db.collection('games').deleteMany({})
    await db.collection('authors').deleteMany({})
    
    const seedPath = path.resolve('db/seed.json')
    const seedData = JSON.parse(fs.readFileSync(seedPath, 'utf8'))
    
    // Insert authors and get their IDs
    const authorsResult = await db.collection('authors').insertMany(seedData.authors)
    const authorIds = Object.values(authorsResult.insertedIds)
    
    // Insert games and get their IDs
    const gamesResult = await db.collection('games').insertMany(seedData.games)
    const gameIds = Object.values(gamesResult.insertedIds)
    
    // Insert reviews with proper ObjectId references
    const reviewsWithIds = seedData.reviews.map(review => ({
      rating: review.rating,
      content: review.content,
      author_id: authorIds[review.author_index],
      game_id: gameIds[review.game_index]
    }))
    
    await db.collection('reviews').insertMany(reviewsWithIds)
    
    console.log('✓ Database seeded successfully!')
  } catch (error) {
    console.error('Error seeding database:', error)
    process.exit(1)
  } finally {
    await closeDB()
  }
}

seedDatabase()