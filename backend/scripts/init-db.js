import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import bcrypt from 'bcryptjs';

// Get the directory name
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.join(__dirname, '..', '.env') });

// Configure logger
import winston from 'winston';

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.printf(({ level, message, timestamp }) => {
      return `${timestamp} ${level}: ${message}`;
    })
  ),
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        winston.format.simple()
      )
    })
  ]
});

// Import models
import '../models/index.js';

// Create database if it doesn't exist
const createDatabase = async () => {
  const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME } = process.env;
  
  // Connect to PostgreSQL without specifying a database
  const sequelize = new Sequelize('postgres', DB_USER, DB_PASSWORD, {
    host: DB_HOST,
    port: DB_PORT,
    dialect: 'postgres',
    logging: false,
  });
  
  try {
    // Check if database exists
    const [results] = await sequelize.query(
      `SELECT 1 FROM pg_database WHERE datname = '${DB_NAME}'`
    );
    
    if (results.length === 0) {
      logger.info(`Database ${DB_NAME} does not exist. Creating...`);
      await sequelize.query(`CREATE DATABASE ${DB_NAME}`);
      logger.info(`Database ${DB_NAME} created successfully.`);
    } else {
      logger.info(`Database ${DB_NAME} already exists.`);
    }
  } catch (error) {
    logger.error('Error creating database:', error);
    throw error;
  } finally {
    await sequelize.close();
  }
};

// Initialize database with models
const initializeDatabase = async () => {
  try {
    // Create database if it doesn't exist
    await createDatabase();
    
    // Import database connection with models
    const { sequelize } = await import('../models/index.js');
    
    // Sync all models
    await sequelize.sync({ force: true });
    logger.info('Database synchronized successfully.');
    
    // Create admin user
    const { User } = await import('../models/auth.model.js');
    await User.create({
      username: 'admin',
      email: 'admin@example.com',
      password: 'admin123', // This will be hashed by the model hooks
      role: 'admin',
    });
    logger.info('Admin user created successfully.');
    
    // Create test user
    await User.create({
      username: 'testuser',
      email: 'test@example.com',
      password: 'test123', // This will be hashed by the model hooks
      role: 'user',
    });
    logger.info('Test user created successfully.');
    
    // Create sample webhooks
    const { Webhook } = await import('../models/webhook.model.js');
    await Webhook.create({
      name: 'Sample Webhook',
      url: 'https://webhook.site/your-test-id',
      secret: 'sample-secret',
      eventTypes: ['user.created', 'user.updated'],
      active: true,
      description: 'Sample webhook for testing',
    });
    logger.info('Sample webhook created successfully.');
    
    await Webhook.create({
      name: 'Order Webhook',
      url: 'https://webhook.site/another-test-id',
      secret: 'order-secret',
      eventTypes: ['order.created', 'order.updated', 'order.fulfilled'],
      active: true,
      description: 'Webhook for order events',
    });
    logger.info('Order webhook created successfully.');
    
    // Create sample events
    const { Event } = await import('../models/event.model.js');
    await Event.create({
      type: 'user.created',
      payload: JSON.stringify({
        id: '123e4567-e89b-12d3-a456-426614174000',
        username: 'newuser',
        email: 'newuser@example.com',
        createdAt: new Date().toISOString()
      }),
      idempotencyKey: 'idem-key-1',
    });
    logger.info('Sample user.created event created successfully.');
    
    await Event.create({
      type: 'order.created',
      payload: JSON.stringify({
        id: '123e4567-e89b-12d3-a456-426614174001',
        customerId: '123e4567-e89b-12d3-a456-426614174000',
        items: [
          { productId: 'prod-1', quantity: 2, price: 19.99 },
          { productId: 'prod-2', quantity: 1, price: 29.99 }
        ],
        total: 69.97,
        createdAt: new Date().toISOString()
      }),
      idempotencyKey: 'idem-key-2',
    });
    logger.info('Sample order.created event created successfully.');
    
    logger.info('Database initialization completed successfully.');
  } catch (error) {
    logger.error('Error initializing database:', error);
    throw error;
  }
};

// Run the initialization
initializeDatabase()
  .then(() => {
    logger.info('Database setup completed successfully.');
    process.exit(0);
  })
  .catch((error) => {
    logger.error('Database setup failed:', error);
    process.exit(1);
  });