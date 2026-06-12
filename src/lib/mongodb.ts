import mongoose from 'mongoose'

const MONGODB_URI = process.env.MONGODB_URI

if (!MONGODB_URI) {
  throw new Error('Please define the MONGODB_URI environment variable inside .env.local')
}

const mongoUri: string = MONGODB_URI

type MongooseConnectionCache = {
  conn: typeof mongoose | null
  promise: Promise<typeof mongoose> | null
}

type MongooseGlobal = typeof globalThis & {
  mongoose?: MongooseConnectionCache
}

const globalForMongoose = globalThis as MongooseGlobal

const cached = globalForMongoose.mongoose ?? {
  conn: null,
  promise: null,
}

if (!globalForMongoose.mongoose) {
  globalForMongoose.mongoose = cached
}

async function connectDB() {
  if (cached.conn) {
    return cached.conn
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      dbName: 'penyewaan_mobil',
    }

    cached.promise = mongoose.connect(mongoUri, opts)
  }

  try {
    cached.conn = await cached.promise
  } catch (error) {
    cached.promise = null
    throw error
  }

  return cached.conn
}

export default connectDB
