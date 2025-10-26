import Queue from 'bull';
import { redisClient } from '../config/redis.js';
import { processWebhookDelivery } from './webhook.service.js';

// Create Bull queues
const eventQueue = new Queue('event-processing', {
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
    password: process.env.REDIS_PASSWORD || ''
  },
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 1000
    },
    removeOnComplete: 100, // Keep last 100 completed jobs
    removeOnFail: 100 // Keep last 100 failed jobs
  }
});

const webhookQueue = new Queue('webhook-delivery', {
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
    password: process.env.REDIS_PASSWORD || ''
  },
  defaultJobOptions: {
    attempts: 5,
    backoff: {
      type: 'exponential',
      delay: 5000
    },
    removeOnComplete: 100,
    removeOnFail: 100
  }
});

// Queue an event for processing
const queueEvent = async (event) => {
  try {
    await eventQueue.add('process-event', { eventId: event.id }, {
      jobId: `event-${event.id}`,
      attempts: 3
    });
    return true;
  } catch (error) {
    console.error('Error queueing event:', error);
    throw error;
  }
};

// Queue a webhook delivery
const queueWebhookDelivery = async (webhookId, eventId, attempt = 1) => {
  try {
    await webhookQueue.add('deliver-webhook', { webhookId, eventId, attempt }, {
      jobId: `webhook-${webhookId}-${eventId}-${attempt}`,
      attempts: 1, // We handle retries manually
      delay: attempt > 1 ? Math.pow(2, attempt - 1) * 1000 : 0 // Exponential backoff
    });
    return true;
  } catch (error) {
    console.error('Error queueing webhook delivery:', error);
    throw error;
  }
};

// Process event queue
eventQueue.process('process-event', async (job) => {
  const { eventId } = job.data;
  try {
    // Find all webhooks that subscribe to this event type
    // This will be implemented in webhook.service.js
    await processWebhookDelivery(eventId);
    return { success: true, eventId };
  } catch (error) {
    console.error(`Error processing event ${eventId}:`, error);
    throw error;
  }
});

// Process webhook delivery queue
webhookQueue.process('deliver-webhook', async (job) => {
  const { webhookId, eventId, attempt } = job.data;
  try {
    // This will be implemented in webhook.service.js
    const result = await processWebhookDelivery(webhookId, eventId, attempt);
    return { success: true, webhookId, eventId, result };
  } catch (error) {
    console.error(`Error delivering webhook ${webhookId} for event ${eventId}:`, error);
    throw error;
  }
});

// Handle queue events
eventQueue.on('completed', (job, result) => {
  console.log(`Event job ${job.id} completed with result:`, result);
});

eventQueue.on('failed', (job, error) => {
  console.error(`Event job ${job.id} failed with error:`, error);
});

webhookQueue.on('completed', (job, result) => {
  console.log(`Webhook job ${job.id} completed with result:`, result);
});

webhookQueue.on('failed', (job, error) => {
  console.error(`Webhook job ${job.id} failed with error:`, error);
  
  // Retry logic for webhook delivery
  const { webhookId, eventId, attempt } = job.data;
  if (attempt < 5) { // Max 5 attempts
    console.log(`Retrying webhook delivery ${webhookId} for event ${eventId}, attempt ${attempt + 1}`);
    queueWebhookDelivery(webhookId, eventId, attempt + 1);
  }
});

export {
  eventQueue,
  webhookQueue,
  queueEvent,
  queueWebhookDelivery
};