import { createEvent, getEventById, getEventsByType } from '../services/event.service.js';

/**
 * Create a new event
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const createEventHandler = async (req, res) => {
  try {
    const { type, source, payload, idempotencyKey } = req.body;
    
    // Validate required fields
    if (!type || !source || !payload) {
      return res.status(400).json({
        success: false,
        message: 'Missing required fields: type, source, payload'
      });
    }
    
    const result = await createEvent({ type, source, payload, idempotencyKey });
    
    return res.status(result.created ? 201 : 200).json({
      success: true,
      data: result.event,
      created: result.created
    });
  } catch (error) {
    console.error('Error in createEventHandler:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create event',
      error: error.message
    });
  }
};

/**
 * Get event by ID
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getEventByIdHandler = async (req, res) => {
  try {
    const { id } = req.params;
    
    const event = await getEventById(id);
    
    return res.status(200).json({
      success: true,
      data: event
    });
  } catch (error) {
    console.error('Error in getEventByIdHandler:', error);
    
    if (error.message === 'Event not found') {
      return res.status(404).json({
        success: false,
        message: 'Event not found'
      });
    }
    
    return res.status(500).json({
      success: false,
      message: 'Failed to get event',
      error: error.message
    });
  }
};

/**
 * Get events by type
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getEventsByTypeHandler = async (req, res) => {
  try {
    const { type } = req.params;
    const { limit, offset } = req.query;
    
    const events = await getEventsByType(type, {
      limit: parseInt(limit) || 10,
      offset: parseInt(offset) || 0
    });
    
    return res.status(200).json({
      success: true,
      data: events.rows,
      total: events.count,
      limit: parseInt(limit) || 10,
      offset: parseInt(offset) || 0
    });
  } catch (error) {
    console.error('Error in getEventsByTypeHandler:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to get events',
      error: error.message
    });
  }
};

/**
 * Get all events
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getAllEventsHandler = async (req, res) => {
  try {
    const { limit, offset, type } = req.query;
    
    let events;
    if (type) {
      events = await getEventsByType(type, {
        limit: parseInt(limit) || 10,
        offset: parseInt(offset) || 0
      });
    } else {
      events = await Event.findAndCountAll({
        limit: parseInt(limit) || 10,
        offset: parseInt(offset) || 0,
        order: [['createdAt', 'DESC']]
      });
    }
    
    return res.status(200).json({
      success: true,
      data: events.rows,
      total: events.count,
      limit: parseInt(limit) || 10,
      offset: parseInt(offset) || 0
    });
  } catch (error) {
    console.error('Error in getAllEventsHandler:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to get events',
      error: error.message
    });
  }
};

export {
  createEventHandler,
  getEventByIdHandler,
  getEventsByTypeHandler,
  getAllEventsHandler
};