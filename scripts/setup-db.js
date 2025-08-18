import fs from 'fs'
import path from 'path'
import { connectDB, closeDB } from '../db/connection.js'
import { checkIfCollectionsEmpty } from '../db/queries.js'

async function setupDatabase() {
  try {
    console.log('Setting up database...')
    
    const db = await connectDB()
    
    // Create indexes for performance
    await db.collection('reviews').createIndex({ author_id: 1 })
    await db.collection('reviews').createIndex({ game_id: 1 })
    console.log('✓ Database indexes created')
    
    // Check if collections are empty and seed if needed
    const isEmpty = await checkIfCollectionsEmpty()
    if (isEmpty) {
      console.log('Database is empty, seeding with initial data...')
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
      console.log('✓ Database seeded with initial data')
    } else {
      console.log('✓ Database already contains data, skipping seed')
    }
    
    console.log('Database setup completed successfully!')
  } catch (error) {
    console.error('Error setting up database:', error)
    process.exit(1)
  } finally {
    await closeDB()
  }
}

setupDatabase()