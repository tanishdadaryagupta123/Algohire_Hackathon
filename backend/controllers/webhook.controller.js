import {
  createWebhook,
  getWebhookById,
  updateWebhook,
  deleteWebhook,
  getAllWebhooks,
  retryWebhookDelivery
} from '../services/webhook.service.js';
import { DeliveryLog } from '../models/index.js';

/**
 * Create a new webhook subscription
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const createWebhookHandler = async (req, res) => {
  try {
    const { name, url, eventTypes, description, headers, retryCount, retryInterval } = req.body;
    
    // Validate required fields
    if (!name || !url || !eventTypes || !Array.isArray(eventTypes) || eventTypes.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: name, url, eventTypes (array)'
      });
    }
    
    const webhook = await createWebhook({
      name,
      url,
      eventTypes,
      description,
      headers,
      retryCount,
      retryInterval
    });
    
    return res.status(201).json({
      success: true,
      data: webhook
    });
  } catch (error) {
    console.error('Error in createWebhookHandler:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create webhook',
      error: error.message
    });
  }
};

/**
 * Get webhook by ID
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getWebhookByIdHandler = async (req, res) => {
  try {
    const { id } = req.params;
    
    const webhook = await getWebhookById(id);
    
    return res.status(200).json({
      success: true,
      data: webhook
    });
  } catch (error) {
    console.error('Error in getWebhookByIdHandler:', error);
    
    if (error.message === 'Webhook not found') {
      return res.status(404).json({
        success: false,
        message: 'Webhook not found'
      });
    }
    
    return res.status(500).json({
      success: false,
      message: 'Failed to get webhook',
      error: error.message
    });
  }
};

/**
 * Update webhook
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const updateWebhookHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, url, eventTypes, description, headers, retryCount, retryInterval, active } = req.body;
    
    const webhook = await updateWebhook(id, {
      name,
      url,
      eventTypes,
      description,
      headers,
      retryCount,
      retryInterval,
      active
    });
    
    return res.status(200).json({
      success: true,
      data: webhook
    });
  } catch (error) {
    console.error('Error in updateWebhookHandler:', error);
    
    if (error.message === 'Webhook not found') {
      return res.status(404).json({
        success: false,
        message: 'Webhook not found'
      });
    }
    
    return res.status(500).json({
      success: false,
      message: 'Failed to update webhook',
      error: error.message
    });
  }
};

/**
 * Delete webhook
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const deleteWebhookHandler = async (req, res) => {
  try {
    const { id } = req.params;
    
    await deleteWebhook(id);
    
    return res.status(200).json({
      success: true,
      message: 'Webhook deleted successfully'
    });
  } catch (error) {
    console.error('Error in deleteWebhookHandler:', error);
    
    if (error.message === 'Webhook not found') {
      return res.status(404).json({
        success: false,
        message: 'Webhook not found'
      });
    }
    
    return res.status(500).json({
      success: false,
      message: 'Failed to delete webhook',
      error: error.message
    });
  }
};

/**
 * Get all webhooks
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getAllWebhooksHandler = async (req, res) => {
  try {
    const { limit, offset, active } = req.query;
    
    const webhooks = await getAllWebhooks({
      limit: parseInt(limit) || 10,
      offset: parseInt(offset) || 0,
      active: active === 'true' ? true : active === 'false' ? false : undefined
    });
    
    return res.status(200).json({
      success: true,
      data: webhooks.rows,
      total: webhooks.count,
      limit: parseInt(limit) || 10,
      offset: parseInt(offset) || 0
    });
  } catch (error) {
    console.error('Error in getAllWebhooksHandler:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to get webhooks',
      error: error.message
    });
  }
};

/**
 * Get delivery logs for a webhook
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getWebhookDeliveryLogsHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { limit, offset, status } = req.query;
    
    // Verify webhook exists
    await getWebhookById(id);
    
    const query = { where: { webhookId: id } };
    if (status) {
      query.where.status = status;
    }
    
    const deliveryLogs = await DeliveryLog.findAndCountAll({
      ...query,
      limit: parseInt(limit) || 10,
      offset: parseInt(offset) || 0,
      order: [['createdAt', 'DESC']],
      include: [{ association: 'event', attributes: ['id', 'type', 'source'] }]
    });
    
    return res.status(200).json({
      success: true,
      data: deliveryLogs.rows,
      total: deliveryLogs.count,
      limit: parseInt(limit) || 10,
      offset: parseInt(offset) || 0
    });
  } catch (error) {
    console.error('Error in getWebhookDeliveryLogsHandler:', error);
    
    if (error.message === 'Webhook not found') {
      return res.status(404).json({
        success: false,
        message: 'Webhook not found'
      });
    }
    
    return res.status(500).json({
      success: false,
      message: 'Failed to get delivery logs',
      error: error.message
    });
  }
};

/**
 * Retry webhook delivery
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const retryWebhookDeliveryHandler = async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await retryWebhookDelivery(id);
    
    return res.status(200).json({
      success: true,
      message: result.message
    });
  } catch (error) {
    console.error('Error in retryWebhookDeliveryHandler:', error);
    
    if (error.message === 'Delivery log not found') {
      return res.status(404).json({
        success: false,
        message: 'Delivery log not found'
      });
    }
    
    return res.status(500).json({
      success: false,
      message: 'Failed to retry webhook delivery',
      error: error.message
    });
  }
};

export {
  createWebhookHandler,
  getWebhookByIdHandler,
  updateWebhookHandler,
  deleteWebhookHandler,
  getAllWebhooksHandler,
  getWebhookDeliveryLogsHandler,
  retryWebhookDeliveryHandler
};