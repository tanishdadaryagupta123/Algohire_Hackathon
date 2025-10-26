#!/bin/bash

echo "===== AlgoHire Webhook Event Relay System Setup ====="

echo "Checking for Node.js..."
if ! command -v node &> /dev/null; then
    echo "Node.js is not installed or not in PATH."
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

echo "Checking for npm..."
if ! command -v npm &> /dev/null; then
    echo "npm is not installed or not in PATH."
    echo "Please install npm from https://nodejs.org/"
    exit 1
fi

echo "Checking for Docker..."
if ! command -v docker &> /dev/null; then
    echo "Docker is not installed or not in PATH."
    echo "Please install Docker from https://www.docker.com/products/docker-desktop/"
    echo "You can still proceed, but you'll need to install PostgreSQL and Redis manually."
    read -p "Do you want to continue without Docker? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
else
    echo "Starting Docker containers..."
    docker-compose up -d
    if [ $? -ne 0 ]; then
        echo "Failed to start Docker containers."
        exit 1
    fi
fi

echo "Installing dependencies..."
npm install
cd backend && npm install && cd ..
cd frontend && npm install --legacy-peer-deps && cd ..

echo "Initializing database..."
node backend/scripts/init-db.js

echo "===== Setup completed successfully! ====="
echo
echo "To start the application:"
echo "npm start"
echo
echo "Or start backend and frontend separately:"
echo "npm run start:backend"
echo "npm run start:frontend"