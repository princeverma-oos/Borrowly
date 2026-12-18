import mongoose from 'mongoose';

let listenersRegistered = false;

/**
 * Connects to MongoDB using MONGO_URI from environment variables.
 * Returns a status object instead of crashing the process so the server
 * can handle database unavailability gracefully.
 */
export async function connectDB() {
  const mongoUri = process.env.MONGO_URI?.trim();

  if (!mongoUri) {
    console.warn(
      '[DB] MONGO_URI is not set in backend/.env. Skipping database connection; live DB operations are unavailable.'
    );
    return {
      connected: false,
      reason: 'MONGO_URI is not configured',
    };
  }

  if (!listenersRegistered) {
    mongoose.connection.on('error', (err) => {
      console.error(`[DB] Mongoose connection error: ${err.message}`);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('[DB] Mongoose disconnected from MongoDB');
    });

    listenersRegistered = true;
  }

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });

    console.log(
      `[DB] MongoDB connected successfully: ${conn.connection.host}/${conn.connection.name}`
    );

    return {
      connected: true,
      host: conn.connection.host,
      name: conn.connection.name,
    };
  } catch (error) {
    console.error(`[DB] Failed to connect to MongoDB: ${error.message}`);
    return {
      connected: false,
      reason: error.message,
    };
  }
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
    console.log('[DB] MongoDB connection closed');
  }
}

export function getDBStatus() {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  return states[mongoose.connection.readyState] || 'unknown';
}

