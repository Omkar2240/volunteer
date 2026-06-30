import express from 'express';
import {
  getAdminStats,
  getVolunteersList,
  logHours,
  getPendingHours,
  approveHours,
  rejectHours,
  getMyLoggedHours,
} from '../controllers/adminController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Admin stats & volunteer directory (Admin Only)
router.get('/stats', protect, admin, getAdminStats);
router.get('/volunteers', protect, admin, getVolunteersList);

// Hours logging (Volunteers submit, Admin approves)
router.post('/hours/log', protect, logHours);
router.get('/hours/my', protect, getMyLoggedHours);
router.get('/hours/pending', protect, admin, getPendingHours);
router.put('/hours/:id/approve', protect, admin, approveHours);
router.put('/hours/:id/reject', protect, admin, rejectHours);

export default router;
