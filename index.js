'use strict'

import pino from "pino"
import { mercurius } from "mercurius"
import { schema } from "./schema.js"
import Fastify from "fastify"
import * as db from "./db/queries.js"
import fs from 'fs'
import path from 'path'
import { connectDB } from './db/connection.js'

const logger = pino({
  transport: {
    target: 'pino/file',
    options: {
      destination: process.stdout.fd
    }
  }
})

// Função para enviar logs ao Loki
async function sendToLoki(logData) {
  try {
    const timestamp = Date.now() * 1000000
    const payload = {
      streams: [{
        stream: {
          service: 'graphql-app',
          level: logData.level,
          environment: process.env.NODE_ENV || 'development'
        },
        values: [[
          timestamp.toString(),
          JSON.stringify(logData)
        ]]
      }]
    }

    await fetch('http://localhost:3100/loki/api/v1/push', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
  } catch (error) {
    console.error('Failed to send log to Loki:', error)
  }
}

// Logger customizado que envia para Loki
const lokiLogger = {
  info: (msg, extra = {}) => {
    const logData = { level: 'info', msg, ...extra, time: Date.now() }
    logger.info(logData)
    sendToLoki(logData)
  },
  error: (msg, extra = {}) => {
    const logData = { level: 'error', msg, ...extra, time: Date.now() }
    logger.error(logData)
    sendToLoki(logData)
  },
  warn: (msg, extra = {}) => {
    const logData = { level: 'warn', msg, ...extra, time: Date.now() }
    logger.warn(logData)
    sendToLoki(logData)
  }
}

const app = Fastify()

const resolvers = {
  Query: {
    games: async () => {
      lokiLogger.info('Fetching all games from database')
      return await db.getAllGames()
    },
    game: async (_, { id }) => {
      return await db.getGameById(id)
    },
    authors: async () => {
      return await db.getAllAuthors()
    },
    author: async (_, { id }) => {
      return await db.getAuthorById(id)
    },
    reviews: async () => {
      return await db.getAllReviews()
    },
    review: async (_, { id }) => {
      return await db.getReviewById(id)
    }
  },
  Mutation: {
    deleteGame: async (_, { id }) => {
      return await db.deleteGame(id)
    },
    addGame: async (_, { game }) => {
      return await db.addGame(game.title, game.platform)
    },
    updateGame: async (_, { id, edits }) => {
      return await db.updateGame(id, edits.title, edits.platform)
    }
  },
  Author: {
    reviews: async (author) => {
      return await db.getReviewsByAuthorId(author.id)
    }
  },
  Review: {
    game: async (review) => {
      return await db.getGameById(review.game_id)
    },
    author: async (review) => {
      return await db.getAuthorById(review.author_id)
    }
  }
}

app.register(mercurius, {
  schema,
  resolvers,
  graphiql: true,
})

app.get('/', async function (req, reply) {
  reply.send({ hello: 'world' })
})

// Initialize database on startup
async function initializeDatabase() {
  try {
    console.log('Initializing database...')
    
    const database = await connectDB()
    
    // Create indexes for performance
    await database.collection('reviews').createIndex({ author_id: 1 })
    await database.collection('reviews').createIndex({ game_id: 1 })
    console.log('✓ Database indexes ready')
    
    // Check if collections are empty and seed if needed
    const isEmpty = await db.checkIfCollectionsEmpty()
    if (isEmpty) {
      console.log('Database is empty, seeding with initial data...')
      const seedPath = path.resolve('db/seed.json')
      const seedData = JSON.parse(fs.readFileSync(seedPath, 'utf8'))
      
      // Insert authors and get their IDs
      const authorsResult = await database.collection('authors').insertMany(seedData.authors)
      const authorIds = Object.values(authorsResult.insertedIds)
      
      // Insert games and get their IDs
      const gamesResult = await database.collection('games').insertMany(seedData.games)
      const gameIds = Object.values(gamesResult.insertedIds)
      
      // Insert reviews with proper ObjectId references
      const reviewsWithIds = seedData.reviews.map(review => ({
        rating: review.rating,
        content: review.content,
        author_id: authorIds[review.author_index],
        game_id: gameIds[review.game_index]
      }))
      
      await database.collection('reviews').insertMany(reviewsWithIds)
      console.log('✓ Database seeded with initial data')
    } else {
      console.log('✓ Database already contains data')
    }
  } catch (error) {
    console.error('Error initializing database:', error)
    process.exit(1)
  }
}

// Start server with database initialization
async function start() {
  try {
    await initializeDatabase()
    await app.listen({ port: 3000 })
    console.log('🚀 Server running on http://localhost:3000')
    console.log('🔍 GraphiQL available at http://localhost:3000/graphiql')
  } catch (error) {
    console.error('Error starting server:', error)
    process.exit(1)
  }
}

start()