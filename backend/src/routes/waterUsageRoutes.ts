import { Router } from 'express';
import { WaterUsageController } from '../controllers/waterUsageController';
import { authenticate } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.post('/log', WaterUsageController.logUsage);
router.get('/:householdId', WaterUsageController.getUsageLogs);
router.get('/:householdId/stats', WaterUsageController.getUsageStats);
router.get('/:householdId/trend', WaterUsageController.getDailyTrend);
router.delete('/:id', WaterUsageController.deleteUsageLog);

export default router;
