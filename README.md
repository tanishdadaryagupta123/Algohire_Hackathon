# AlgoHire Webhook Event Relay System

A robust webhook event relay system for delivering events to third-party applications. This system allows you to manage webhook subscriptions, send events to subscribers, and monitor delivery status.

## Architecture

The system is built with a modern tech stack and follows a microservices-inspired architecture:

- **Backend**: Node.js with Express.js REST API
- **Database**: PostgreSQL for persistent storage
- **Cache & Queue**: Redis for caching and background job processing
- **Frontend**: React with Tailwind CSS and ShadCN UI components

## Core Features

- **Event Management**: Create, store, and process events with idempotency support
- **Webhook Subscription Management**: Register and manage webhook endpoints
- **Secure Webhook Delivery**: HMAC signatures for payload verification
- **Asynchronous Processing**: Background workers for reliable delivery with retry logic
- **Dashboard UI**: Modern interface for monitoring and management
- **Comprehensive Logging**: Detailed logs for troubleshooting and auditing

## Prerequisites

- Node.js (v16+)
- npm or yarn
- Docker and Docker Compose (recommended for easy setup)
- PostgreSQL (if not using Docker)
- Redis (if not using Docker)

## Getting Started

### Prerequisites

- Node.js (v16+)
- Docker and Docker Compose

### Installation

1. **Clone the repository**

2. **Start the database services**
   ```bash
   docker-compose up -d
   ```

3. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

4. **Install frontend dependencies**
   ```bash
   cd frontend
   npm install --legacy-peer-deps
   ```

5. **Start the backend server**
   ```bash
   cd backend
   npm start
   ```

6. **Start the frontend development server**
   ```bash
   cd frontend
   npm run dev
   ```

7. **Access the application**
   - Frontend: http://localhost:5173 (or the port shown in your terminal)
   - Backend API: http://localhost:5000

## API Documentation

### Events API

- `POST /api/events` - Create a new event
- `GET /api/events/:id` - Get event by ID
- `GET /api/events/type/:type` - Get events by type
- `GET /api/events` - Get all events (paginated)

### Webhooks API

- `POST /api/webhooks` - Create a new webhook subscription
- `GET /api/webhooks/:id` - Get webhook by ID
- `PUT /api/webhooks/:id` - Update webhook
- `DELETE /api/webhooks/:id` - Delete webhook
- `GET /api/webhooks` - Get all webhooks
- `GET /api/webhooks/:id/logs` - Get delivery logs for a webhook
- `POST /api/webhooks/:id/retry/:logId` - Retry a failed delivery

## Dashboard Features

- **Overview Dashboard**: System metrics and recent activity
- **Webhooks Management**: Create, view, and manage webhook subscriptions
- **Events Management**: Create test events and view event history
- **Delivery Logs**: Monitor webhook delivery status and retry failed deliveries