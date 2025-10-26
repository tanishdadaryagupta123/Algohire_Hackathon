import express from 'express';
import {
  createWebhookHandler,
  getWebhookByIdHandler,
  updateWebhookHandler,
  deleteWebhookHandler,
  getAllWebhooksHandler,
  getWebhookDeliveryLogsHandler,
  retryWebhookDeliveryHandler
} from '../controllers/webhook.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';

const router = express.Router();

// Apply auth middleware to all routes
router.use(authMiddleware);

// Create a new webhook
router.post('/', createWebhookHandler);

// Get all webhooks
router.get('/', getAllWebhooksHandler);

// Get webhook by ID
router.get('/:id', getWebhookByIdHandler);

// Update webhook
router.put('/:id', updateWebhookHandler);

// Delete webhook
router.delete('/:id', deleteWebhookHandler);

// Get delivery logs for a webhook
router.get('/:id/logs', getWebhookDeliveryLogsHandler);

// Retry webhook delivery
router.post('/delivery/:id/retry', retryWebhookDeliveryHandler);

export default router;