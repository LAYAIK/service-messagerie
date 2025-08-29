// src/routes/notificationRoutes.js
import express from 'express';
import { creerNotification } from '../controllers/notificationController1.js';

const router = express.Router();
router.post('/notifications', creerNotification);

const notificationRoutes = router;
export default notificationRoutes