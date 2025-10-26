import Redis from 'ioredis';
import dotenv from 'dotenv';

dotenv.config();

// Create Redis client
const redisClient = new Redis({
  host: process.env.REDIS_HOST || 'localhost',
  port: process.env.REDIS_PORT || 6379,
  password: process.env.REDIS_PASSWORD || '',
  retryStrategy: (times) => {
    // Retry connection with exponential backoff
    const delay = Math.min(times * 50, 2000);
    return delay;
  }
});

// Handle Redis connection events
redisClient.on('connect', () => {
  console.log('Redis client connected');
});

redisClient.on('error', (err) => {
  console.error('Redis client error:', err);
});

// Helper functions for working with Redis
const setCache = async (key, value, expiry = 3600) => {
  try {
    if (typeof value === 'object') {
      value = JSON.stringify(value);
    }
    await redisClient.set(key, value, 'EX', expiry);
    return true;
  } catch (error) {
    console.error('Redis setCache error:', error);
    return false;
  }
};

const getCache = async (key) => {
  try {
    const data = await redisClient.get(key);
    if (!data) return null;
    
    try {
      return JSON.parse(data);
    } catch {
      return data;
    }
  } catch (error) {
    console.error('Redis getCache error:', error);
    return null;
  }
};

const deleteCache = async (key) => {
  try {
    await redisClient.del(key);
    return true;
  } catch (error) {
    console.error('Redis deleteCache error:', error);
    return false;
  }
};

export { redisClient, setCache, getCache, deleteCache };