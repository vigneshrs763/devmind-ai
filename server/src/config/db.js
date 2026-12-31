import mongoose from 'mongoose';

let isConnected = false;

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI;

  if (!uri || uri.includes('USERNAME:PASSWORD') || uri.includes('YOUR_CLUSTER')) {
    console.warn(
      '[DB] MONGODB_URI is not configured yet. Copy server/.env.example to server/.env and add your MongoDB Atlas connection string.'
    );
    return false;
  }

  try {
    mongoose.set('strictQuery', true);
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 8000,
    });
    isConnected = true;
    console.log(`[DB] Connected to MongoDB: ${mongoose.connection.name}`);

    mongoose.connection.on('disconnected', () => {
      isConnected = false;
      console.warn('[DB] MongoDB disconnected.');
    });
    mongoose.connection.on('reconnected', () => {
      isConnected = true;
      console.log('[DB] MongoDB reconnected.');
    });
    return true;
  } catch (err) {
    isConnected = false;
    console.error('[DB] Failed to connect to MongoDB:', err.message);
    return false;
  }
}

export function getDatabaseStatus() {
  const readyState = mongoose.connection.readyState;
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  return {
    connected: isConnected && readyState === 1,
    state: states[readyState] || 'unknown',
    database: readyState === 1 ? mongoose.connection.name : null,
  };
}
