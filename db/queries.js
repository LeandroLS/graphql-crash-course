import { ObjectId } from 'mongodb'
import { connectDB } from './connection.js'

// Game queries
export const getAllGames = async () => {
  const db = await connectDB()
  return await db.collection('games').find({}).sort({ _id: 1 }).toArray()
}

export const getGameById = async (id) => {
  const db = await connectDB()
  return await db.collection('games').findOne({ _id: new ObjectId(id) })
}

export const addGame = async (title, platform) => {
  const db = await connectDB()
  const result = await db.collection('games').insertOne({ title, platform })
  return await db.collection('games').findOne({ _id: result.insertedId })
}

export const updateGame = async (id, title, platform) => {
  const updateFields = {}
  
  if (title !== undefined) {
    updateFields.title = title
  }
  
  if (platform !== undefined) {
    updateFields.platform = platform
  }
  
  if (Object.keys(updateFields).length === 0) {
    throw new Error('No fields to update')
  }
  
  const db = await connectDB()
  await db.collection('games').updateOne(
    { _id: new ObjectId(id) },
    { $set: updateFields }
  )
  return await db.collection('games').findOne({ _id: new ObjectId(id) })
}

export const deleteGame = async (id) => {
  const db = await connectDB()
  await db.collection('games').deleteOne({ _id: new ObjectId(id) })
  return await db.collection('games').find({}).sort({ _id: 1 }).toArray()
}

// Author queries
export const getAllAuthors = async () => {
  const db = await connectDB()
  return await db.collection('authors').find({}).sort({ _id: 1 }).toArray()
}

export const getAuthorById = async (id) => {
  const db = await connectDB()
  return await db.collection('authors').findOne({ _id: new ObjectId(id) })
}

export const getReviewsByAuthorId = async (authorId) => {
  const db = await connectDB()
  return await db.collection('reviews').find({ author_id: new ObjectId(authorId) }).toArray()
}

// Review queries
export const getAllReviews = async () => {
  const db = await connectDB()
  return await db.collection('reviews').find({}).sort({ _id: 1 }).toArray()
}

export const getReviewById = async (id) => {
  const db = await connectDB()
  return await db.collection('reviews').findOne({ _id: new ObjectId(id) })
}

export const getReviewsByGameId = async (gameId) => {
  const db = await connectDB()
  return await db.collection('reviews').find({ game_id: new ObjectId(gameId) }).toArray()
}

// Utility queries
export const checkIfCollectionsEmpty = async () => {
  const db = await connectDB()
  const authorCount = await db.collection('authors').countDocuments()
  const gameCount = await db.collection('games').countDocuments()
  const reviewCount = await db.collection('reviews').countDocuments()
  
  return authorCount === 0 && gameCount === 0 && reviewCount === 0
}