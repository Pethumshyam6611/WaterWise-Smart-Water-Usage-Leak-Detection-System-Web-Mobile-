import { Router } from 'express';
import { AlertController } from '../controllers/alertController';
import { authenticate } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.get('/household/:householdId', AlertController.getHouseholdAlerts);
router.get('/household/:householdId/stats', AlertController.getAlertStats);
router.get('/:id', AlertController.getAlertById);
router.patch('/:id/read', AlertController.markAsRead);
router.patch('/read/multiple', AlertController.markMultipleAsRead);
router.patch('/:id/resolve', AlertController.resolveAlert);
router.delete('/:id', AlertController.deleteAlert);

export default router;
