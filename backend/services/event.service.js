import { Event } from '../models/index.js';
import { setCache, getCache } from '../config/redis.js';
import { v4 as uuidv4 } from 'uuid';
import { queueEvent } from './queue.service.js';

/**
 * Create a new event with idempotency support
 * @param {Object} eventData - Event data
 * @param {string} eventData.type - Event type (e.g., job.created, candidate.updated)
 * @param {string} eventData.source - Source module that generated the event
 * @param {Object} eventData.payload - Event payload data
 * @param {string} [eventData.idempotencyKey] - Optional custom idempotency key
 * @returns {Promise<Object>} Created event
 */
const createEvent = async ({ type, source, payload, idempotencyKey }) => {
  try {
    // Generate idempotency key if not provided
    if (!idempotencyKey) {
      idempotencyKey = `${type}_${source}_${uuidv4()}`;
    }

    // Check cache first for faster response
    const cachedEvent = await getCache(`event:${idempotencyKey}`);
    if (cachedEvent) {
      return { event: cachedEvent, created: false };
    }

    // Check database for existing event with same idempotency key
    const existingEvent = await Event.findOne({ where: { idempotencyKey } });
    if (existingEvent) {
      // Cache the result for future requests
      await setCache(`event:${idempotencyKey}`, existingEvent, 3600);
      return { event: existingEvent, created: false };
    }

    // Create new event
    const event = await Event.create({
      type,
      source,
      payload,
      idempotencyKey
    });

    // Cache the new event
    await setCache(`event:${idempotencyKey}`, event, 3600);

    // Queue the event for processing
    await queueEvent(event);

    return { event, created: true };
  } catch (error) {
    console.error('Error creating event:', error);
    throw error;
  }
};

/**
 * Get event by ID
 * @param {string} id - Event ID
 * @returns {Promise<Object>} Event
 */
const getEventById = async (id) => {
  try {
    // Check cache first
    const cachedEvent = await getCache(`event:id:${id}`);
    if (cachedEvent) {
      return cachedEvent;
    }

    // Get from database
    const event = await Event.findByPk(id);
    if (!event) {
      throw new Error('Event not found');
    }

    // Cache the result
    await setCache(`event:id:${id}`, event, 3600);

    return event;
  } catch (error) {
    console.error('Error getting event by ID:', error);
    throw error;
  }
};

/**
 * Get events by type
 * @param {string} type - Event type
 * @param {Object} options - Query options
 * @returns {Promise<Array>} Events
 */
const getEventsByType = async (type, options = {}) => {
  try {
    const { limit = 10, offset = 0 } = options;

    const events = await Event.findAndCountAll({
      where: { type },
      limit,
      offset,
      order: [['createdAt', 'DESC']]
    });

    return events;
  } catch (error) {
    console.error('Error getting events by type:', error);
    throw error;
  }
};

/**
 * Mark event as processed
 * @param {string} id - Event ID
 * @returns {Promise<Object>} Updated event
 */
const markEventAsProcessed = async (id) => {
  try {
    const event = await Event.findByPk(id);
    if (!event) {
      throw new Error('Event not found');
    }

    event.processed = true;
    event.processedAt = new Date();
    await event.save();

    // Update cache
    await setCache(`event:id:${id}`, event, 3600);
    await setCache(`event:${event.idempotencyKey}`, event, 3600);

    return event;
  } catch (error) {
    console.error('Error marking event as processed:', error);
    throw error;
  }
};

export {
  createEvent,
  getEventById,
  getEventsByType,
  markEventAsProcessed
};