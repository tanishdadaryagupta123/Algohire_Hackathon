import express from 'express';
import {
  createEventHandler,
  getEventByIdHandler,
  getEventsByTypeHandler,
  getAllEventsHandler
} from '../controllers/event.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';

const router = express.Router();

// Apply auth middleware to all routes
router.use(authMiddleware);

// Create a new event
router.post('/', createEventHandler);

// Get all events
router.get('/', getAllEventsHandler);

// Get event by ID
router.get('/:id', getEventByIdHandler);

// Get events by type
router.get('/type/:type', getEventsByTypeHandler);

export default router;