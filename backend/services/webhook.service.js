import { Webhook, Event, DeliveryLog } from '../models/index.js';
import { setCache, getCache, deleteCache } from '../config/redis.js';
import { queueWebhookDelivery } from './queue.service.js';
import axios from 'axios';
import crypto from 'crypto';
import { Op } from 'sequelize';

/**
 * Create a new webhook subscription
 * @param {Object} webhookData - Webhook data
 * @returns {Promise<Object>} Created webhook
 */
const createWebhook = async (webhookData) => {
  try {
    const webhook = await Webhook.create(webhookData);
    
    // Cache the webhook
    await setCache(`webhook:${webhook.id}`, webhook, 3600);
    
    // Invalidate event types cache
    await deleteCache('webhooks:event-types');
    
    return webhook;
  } catch (error) {
    console.error('Error creating webhook:', error);
    throw error;
  }
};

/**
 * Get webhook by ID
 * @param {string} id - Webhook ID
 * @returns {Promise<Object>} Webhook
 */
const getWebhookById = async (id) => {
  try {
    // Check cache first
    const cachedWebhook = await getCache(`webhook:${id}`);
    if (cachedWebhook) {
      return cachedWebhook;
    }
    
    // Get from database
    const webhook = await Webhook.findByPk(id);
    if (!webhook) {
      throw new Error('Webhook not found');
    }
    
    // Cache the result
    await setCache(`webhook:${id}`, webhook, 3600);
    
    return webhook;
  } catch (error) {
    console.error('Error getting webhook by ID:', error);
    throw error;
  }
};

/**
 * Update webhook
 * @param {string} id - Webhook ID
 * @param {Object} webhookData - Updated webhook data
 * @returns {Promise<Object>} Updated webhook
 */
const updateWebhook = async (id, webhookData) => {
  try {
    const webhook = await Webhook.findByPk(id);
    if (!webhook) {
      throw new Error('Webhook not found');
    }
    
    // Update webhook
    await webhook.update(webhookData);
    
    // Update cache
    await setCache(`webhook:${id}`, webhook, 3600);
    
    // Invalidate event types cache
    await deleteCache('webhooks:event-types');
    
    return webhook;
  } catch (error) {
    console.error('Error updating webhook:', error);
    throw error;
  }
};

/**
 * Delete webhook
 * @param {string} id - Webhook ID
 * @returns {Promise<boolean>} Success
 */
const deleteWebhook = async (id) => {
  try {
    const webhook = await Webhook.findByPk(id);
    if (!webhook) {
      throw new Error('Webhook not found');
    }
    
    await webhook.destroy();
    
    // Remove from cache
    await deleteCache(`webhook:${id}`);
    
    // Invalidate event types cache
    await deleteCache('webhooks:event-types');
    
    return true;
  } catch (error) {
    console.error('Error deleting webhook:', error);
    throw error;
  }
};

/**
 * Get all webhooks
 * @param {Object} options - Query options
 * @returns {Promise<Array>} Webhooks
 */
const getAllWebhooks = async (options = {}) => {
  try {
    const { limit = 10, offset = 0, active } = options;
    
    const query = {};
    if (active !== undefined) {
      query.where = { active };
    }
    
    const webhooks = await Webhook.findAndCountAll({
      ...query,
      limit,
      offset,
      order: [['createdAt', 'DESC']]
    });
    
    return webhooks;
  } catch (error) {
    console.error('Error getting all webhooks:', error);
    throw error;
  }
};

/**
 * Get webhooks by event type
 * @param {string} eventType - Event type
 * @returns {Promise<Array>} Webhooks
 */
const getWebhooksByEventType = async (eventType) => {
  try {
    // Check cache first
    const cachedWebhooks = await getCache(`webhooks:type:${eventType}`);
    if (cachedWebhooks) {
      return cachedWebhooks;
    }
    
    // Get from database
    const webhooks = await Webhook.findAll({
      where: {
        active: true,
        eventTypes: { [Op.contains]: [eventType] }
      }
    });
    
    // Cache the result
    await setCache(`webhooks:type:${eventType}`, webhooks, 3600);
    
    return webhooks;
  } catch (error) {
    console.error('Error getting webhooks by event type:', error);
    throw error;
  }
};

/**
 * Generate HMAC signature for webhook payload
 * @param {string} secretKey - Webhook secret key
 * @param {Object} payload - Payload to sign
 * @returns {string} HMAC signature
 */
const generateSignature = (secretKey, payload) => {
  const hmac = crypto.createHmac('sha256', secretKey);
  hmac.update(typeof payload === 'string' ? payload : JSON.stringify(payload));
  return hmac.digest('hex');
};

/**
 * Process webhook delivery for an event
 * @param {string} eventId - Event ID
 * @returns {Promise<boolean>} Success
 */
const processWebhookDelivery = async (eventId) => {
  try {
    const event = await Event.findByPk(eventId);
    if (!event) {
      throw new Error('Event not found');
    }
    
    // Find all webhooks that subscribe to this event type
    const webhooks = await getWebhooksByEventType(event.type);
    
    // Queue delivery for each webhook
    for (const webhook of webhooks) {
      await queueWebhookDelivery(webhook.id, event.id);
    }
    
    return true;
  } catch (error) {
    console.error('Error processing webhook delivery:', error);
    throw error;
  }
};

/**
 * Deliver webhook
 * @param {string} webhookId - Webhook ID
 * @param {string} eventId - Event ID
 * @param {number} attempt - Attempt number
 * @returns {Promise<Object>} Delivery result
 */
const deliverWebhook = async (webhookId, eventId, attempt = 1) => {
  let deliveryLog;
  const startTime = Date.now();
  
  try {
    // Get webhook and event
    const [webhook, event] = await Promise.all([
      getWebhookById(webhookId),
      Event.findByPk(eventId)
    ]);
    
    if (!webhook || !event) {
      throw new Error('Webhook or event not found');
    }
    
    // Check if delivery log exists
    deliveryLog = await DeliveryLog.findOne({
      where: { webhookId, eventId }
    });
    
    if (!deliveryLog) {
      // Create delivery log
      deliveryLog = await DeliveryLog.create({
        webhookId,
        eventId,
        status: 'pending',
        attemptCount: 0
      });
    }
    
    // Update attempt count
    deliveryLog.attemptCount = attempt;
    deliveryLog.status = 'retrying';
    await deliveryLog.save();
    
    // Prepare payload
    const payload = {
      id: event.id,
      type: event.type,
      source: event.source,
      data: event.payload,
      timestamp: event.createdAt.toISOString()
    };
    
    // Generate signature
    const signature = generateSignature(webhook.secretKey, payload);
    
    // Prepare headers
    const headers = {
      'Content-Type': 'application/json',
      'X-AlgoHire-Signature': signature,
      'X-AlgoHire-Event': event.type,
      'X-AlgoHire-Delivery': deliveryLog.id,
      'X-AlgoHire-Timestamp': new Date().toISOString(),
      ...webhook.headers
    };
    
    // Send webhook
    const response = await axios({
      method: 'POST',
      url: webhook.url,
      headers,
      data: payload,
      timeout: 10000 // 10 seconds timeout
    });
    
    // Update delivery log
    deliveryLog.status = 'success';
    deliveryLog.responseStatus = response.status;
    deliveryLog.responseBody = response.data ? JSON.stringify(response.data).substring(0, 1000) : null;
    deliveryLog.requestHeaders = headers;
    deliveryLog.requestBody = payload;
    deliveryLog.signature = signature;
    deliveryLog.duration = Date.now() - startTime;
    deliveryLog.nextAttemptAt = null;
    await deliveryLog.save();
    
    return { success: true, deliveryLog };
  } catch (error) {
    console.error(`Error delivering webhook ${webhookId} for event ${eventId}:`, error);
    
    // Update delivery log with error
    if (deliveryLog) {
      deliveryLog.status = attempt >= 5 ? 'failed' : 'retrying';
      deliveryLog.error = error.message || 'Unknown error';
      deliveryLog.responseStatus = error.response?.status || null;
      deliveryLog.responseBody = error.response?.data ? JSON.stringify(error.response.data).substring(0, 1000) : null;
      deliveryLog.duration = Date.now() - startTime;
      
      // Set next attempt time if not final attempt
      if (attempt < 5) {
        const delay = Math.pow(2, attempt) * 1000; // Exponential backoff
        deliveryLog.nextAttemptAt = new Date(Date.now() + delay);
      } else {
        deliveryLog.nextAttemptAt = null;
      }
      
      await deliveryLog.save();
    }
    
    throw error;
  }
};

/**
 * Retry failed webhook delivery
 * @param {string} deliveryLogId - Delivery log ID
 * @returns {Promise<Object>} Retry result
 */
const retryWebhookDelivery = async (deliveryLogId) => {
  try {
    const deliveryLog = await DeliveryLog.findByPk(deliveryLogId);
    if (!deliveryLog) {
      throw new Error('Delivery log not found');
    }
    
    // Queue for retry
    await queueWebhookDelivery(
      deliveryLog.webhookId,
      deliveryLog.eventId,
      deliveryLog.attemptCount + 1
    );
    
    return { success: true, message: 'Webhook delivery queued for retry' };
  } catch (error) {
    console.error('Error retrying webhook delivery:', error);
    throw error;
  }
};

export {
  createWebhook,
  getWebhookById,
  updateWebhook,
  deleteWebhook,
  getAllWebhooks,
  getWebhooksByEventType,
  generateSignature,
  processWebhookDelivery,
  deliverWebhook,
  retryWebhookDelivery
};