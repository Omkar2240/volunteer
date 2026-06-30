import express from 'express';
import {
  getOpportunities,
  getOpportunityById,
  createOpportunity,
  updateOpportunity,
  deleteOpportunity,
  signUpForOpportunity,
  withdrawFromOpportunity,
} from '../controllers/opportunityController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(getOpportunities)
  .post(protect, admin, createOpportunity);

router.route('/:id')
  .get(getOpportunityById)
  .put(protect, admin, updateOpportunity)
  .delete(protect, admin, deleteOpportunity);

router.post('/:id/signup', protect, signUpForOpportunity);
router.post('/:id/withdraw', protect, withdrawFromOpportunity);

export default router;
