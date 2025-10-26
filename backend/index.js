import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import morgan from "morgan";
import { sequelize, syncModels } from './models/index.js';
import { testConnection as testDatabaseConnection } from './config/database.js';
import { redisClient } from './config/redis.js';
import eventRouter from './routers/event.router.js';
import webhookRouter from './routers/webhook.router.js';
import authRouter from './routers/auth.router.js';
import logger from './config/logger.js';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Get the directory name for ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use(morgan('dev'));

// Create logs directory if it doesn't exist
import fs from 'fs';
if (!fs.existsSync(path.join(__dirname, 'logs'))) {
  fs.mkdirSync(path.join(__dirname, 'logs'));
}

// Routes
app.use('/api/events', eventRouter);
app.use('/api/webhooks', webhookRouter);
app.use('/api/auth', authRouter);

app.get("/", (req, res) => {
  res.send("AlgoHire Webhook Event Relay System API is running...");
});

// Error handling middleware
app.use((err, req, res, next) => {
  logger.error(`${err.status || 500} - ${err.message} - ${req.originalUrl} - ${req.method} - ${req.ip}`);
  res.status(err.status || 500).json({
    message: err.message,
    error: process.env.NODE_ENV === 'development' ? err : {}
  });
});

// Initialize database and Redis
const initializeServices = async () => {
  try {
    // Test database connection
    await testDatabaseConnection();
    logger.info('Database connection established');
    
    // Sync models with database
    await syncModels();
    logger.info('Database models synchronized');
    
    // Start server
    app.listen(PORT, () => {
      logger.info(`Server running on port ${PORT}`);
    });
  } catch (error) {
    logger.error('Failed to initialize services:', error);
    process.exit(1);
  }
};

// Handle Redis connection events
redisClient.on('connect', () => {
  logger.info('Redis client connected');
});

redisClient.on('error', (err) => {
  logger.error('Redis client error:', err);
});

// Handle process termination
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  redisClient.quit().then(() => {
    logger.info('Redis connection closed');
    process.exit(0);
  });
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

// Initialize services
initializeServices();
