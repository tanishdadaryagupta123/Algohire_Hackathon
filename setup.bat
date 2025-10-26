@echo off
echo ===== AlgoHire Webhook Event Relay System Setup =====

echo Checking for Node.js...
where node >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo Node.js is not installed or not in PATH.
    echo Please install Node.js from https://nodejs.org/
    exit /b 1
)

echo Checking for npm...
where npm >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo npm is not installed or not in PATH.
    echo Please install npm from https://nodejs.org/
    exit /b 1
)

echo Checking for Docker...
where docker >nul 2>nul
if %ERRORLEVEL% neq 0 (
    echo Docker is not installed or not in PATH.
    echo Please install Docker from https://www.docker.com/products/docker-desktop/
    echo You can still proceed, but you'll need to install PostgreSQL and Redis manually.
    choice /C YN /M "Do you want to continue without Docker?"
    if %ERRORLEVEL% equ 2 exit /b 1
) else (
    echo Starting Docker containers...
    docker-compose up -d
    if %ERRORLEVEL% neq 0 (
        echo Failed to start Docker containers.
        exit /b 1
    )
)

echo Installing dependencies...
npm install
cd backend && npm install && cd ..
cd frontend && npm install --legacy-peer-deps && cd ..

echo Initializing database...
node backend/scripts/init-db.js

echo ===== Setup completed successfully! =====
echo.
echo To start the application:
echo npm start
echo.
echo Or start backend and frontend separately:
echo npm run start:backend
echo npm run start:frontend