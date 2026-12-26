import express from 'express';
import { chatWithAssistant, classifyComplaint } from '../controllers/aiController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Protect all AI routes so queries are role-scoped to the logged-in user
router.use(protect);

router.post('/chat', chatWithAssistant);
router.post('/classify-complaint', classifyComplaint);

export default router;
