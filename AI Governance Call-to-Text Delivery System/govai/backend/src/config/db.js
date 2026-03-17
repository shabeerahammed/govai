import mongoose from 'mongoose';
import { env } from './env.js';

let isConnected = false;

export const connectDb = async () => {
  if (!env.mongoUri) {
    console.warn('[db] MONGO_URI not set. Falling back to in-memory storage.');
    return { connected: false };
  }

  if (isConnected) return { connected: true };

  await mongoose.connect(env.mongoUri, {
    autoIndex: true,
  });

  isConnected = true;
  console.log('[db] MongoDB connected');
  return { connected: true };
};

export const isDbConnected = () => isConnected;
