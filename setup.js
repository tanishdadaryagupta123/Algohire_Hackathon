import { createClient } from 'ioredis';
import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Get the directory name
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config({ path: path.join(__dirname, 'backend', '.env') });

console.log('🔍 Checking system requirements...');

// Check if Docker is installed
const checkDocker = async () => {
  try {
    const { execSync } = await import('child_process');
    execSync('docker --version', { stdio: 'pipe' });
    console.log('✅ Docker is installed');
    return true;
  } catch (error) {
    console.log('❌ Docker is not installed or not in PATH');
    console.log('Please install Docker from https://www.docker.com/products/docker-desktop/');
    return false;
  }
};

// Check if Docker Compose is installed
const checkDockerCompose = async () => {
  try {
    const { execSync } = await import('child_process');
    execSync('docker-compose --version', { stdio: 'pipe' });
    console.log('✅ Docker Compose is installed');
    return true;
  } catch (error) {
    console.log('❌ Docker Compose is not installed or not in PATH');
    console.log('Please install Docker Compose from https://docs.docker.com/compose/install/');
    return false;
  }
};

// Check PostgreSQL connection
const checkPostgres = async () => {
  const sequelize = new Sequelize(
    process.env.DB_NAME || 'algohire_webhook',
    process.env.DB_USER || 'postgres',
    process.env.DB_PASSWORD || 'postgres',
    {
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      dialect: 'postgres',
      logging: false,
    }
  );

  try {
    await sequelize.authenticate();
    console.log('✅ PostgreSQL connection successful');
    return true;
  } catch (error) {
    console.log('❌ PostgreSQL connection failed:', error.message);
    console.log('Make sure PostgreSQL is running and accessible with the credentials in .env');
    return false;
  } finally {
    await sequelize.close();
  }
};

// Check Redis connection
const checkRedis = async () => {
  const redis = new createClient({
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
    password: process.env.REDIS_PASSWORD || '',
  });

  try {
    await redis.ping();
    console.log('✅ Redis connection successful');
    return true;
  } catch (error) {
    console.log('❌ Redis connection failed:', error.message);
    console.log('Make sure Redis is running and accessible with the credentials in .env');
    return false;
  } finally {
    redis.disconnect();
  }
};

// Check if Node.js version is compatible
const checkNodeVersion = () => {
  const nodeVersion = process.version;
  const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0], 10);
  
  if (majorVersion >= 16) {
    console.log(`✅ Node.js version ${nodeVersion} is compatible`);
    return true;
  } else {
    console.log(`❌ Node.js version ${nodeVersion} is not compatible. Please use Node.js 16 or higher.`);
    return false;
  }
};

// Check if npm is installed
const checkNpm = async () => {
  try {
    const { execSync } = await import('child_process');
    execSync('npm --version', { stdio: 'pipe' });
    console.log('✅ npm is installed');
    return true;
  } catch (error) {
    console.log('❌ npm is not installed or not in PATH');
    console.log('Please install npm from https://nodejs.org/');
    return false;
  }
};

// Main function
const main = async () => {
  console.log('\n🔧 AlgoHire Webhook Event Relay System - Setup Check\n');
  
  const nodeVersionOk = checkNodeVersion();
  const npmOk = await checkNpm();
  const dockerOk = await checkDocker();
  const dockerComposeOk = await checkDockerCompose();
  
  if (dockerOk && dockerComposeOk) {
    console.log('\n🚀 You can start the required services with Docker Compose:');
    console.log('docker-compose up -d');
  }
  
  console.log('\n🔍 Checking database connections...');
  const postgresOk = await checkPostgres();
  const redisOk = await checkRedis();
  
  console.log('\n📋 Summary:');
  console.log(`Node.js: ${nodeVersionOk ? '✅' : '❌'}`);
  console.log(`npm: ${npmOk ? '✅' : '❌'}`);
  console.log(`Docker: ${dockerOk ? '✅' : '❌'}`);
  console.log(`Docker Compose: ${dockerComposeOk ? '✅' : '❌'}`);
  console.log(`PostgreSQL: ${postgresOk ? '✅' : '❌'}`);
  console.log(`Redis: ${redisOk ? '✅' : '❌'}`);
  
  if (nodeVersionOk && npmOk && postgresOk && redisOk) {
    console.log('\n✅ All requirements are met! You can start the application.');
    console.log('\nTo start the backend:');
    console.log('cd backend && npm start');
    console.log('\nTo start the frontend:');
    console.log('cd frontend && npm run dev');
  } else {
    console.log('\n❌ Some requirements are not met. Please fix the issues above before starting the application.');
    console.log('\nRefer to the README.md file for detailed setup instructions.');
  }
};

main().catch(console.error);