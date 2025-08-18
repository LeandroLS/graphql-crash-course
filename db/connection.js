import { MongoClient } from 'mongodb'

const client = new MongoClient(process.env.DB_URL || 'mongodb://localhost:27017/graphql_course', {
  maxPoolSize: 20,
  maxIdleTimeMS: 30000,
  serverSelectionTimeoutMS: 2000,
})

let db

export const connectDB = async () => {
  if (!db) {
    await client.connect()
    db = client.db('graphql_course')
  }
  return db
}

export const closeDB = async () => {
  await client.close()
}

export default { connectDB, closeDB }