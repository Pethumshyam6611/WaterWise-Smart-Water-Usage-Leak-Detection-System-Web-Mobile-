import { Router } from 'express';
import { ApplianceController } from '../controllers/applianceController';
import { authenticate } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.post('/', ApplianceController.createAppliance);
router.get('/household/:householdId', ApplianceController.getHouseholdAppliances);
router.get('/:id', ApplianceController.getApplianceById);
router.put('/:id', ApplianceController.updateAppliance);
router.delete('/:id', ApplianceController.deleteAppliance);
router.patch('/:id/toggle', ApplianceController.toggleActive);
router.put('/:id/schedule', ApplianceController.updateSchedule);

export default router;
