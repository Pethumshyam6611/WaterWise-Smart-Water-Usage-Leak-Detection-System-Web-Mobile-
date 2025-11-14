import { Router } from 'express';
import { AIController } from '../controllers/aiController';
import { authenticate } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.post('/:householdId/predict', AIController.predictUsage);
router.post('/:householdId/bill-estimate', AIController.getBillEstimate);
router.get('/:householdId/recommendations', AIController.getRecommendations);
router.get('/:householdId/predictions', AIController.getPredictionHistory);
router.put('/predictions/:id/actual', AIController.updatePredictionActual);

export default router;
