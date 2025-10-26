import express from 'express';
import { loginHandler, registerHandler, getUserProfileHandler } from '../controllers/auth.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';

const router = express.Router();

// Public routes
router.post('/login', loginHandler);
router.post('/register', registerHandler);

// Protected routes
router.get('/profile', authMiddleware, getUserProfileHandler);

export default router;