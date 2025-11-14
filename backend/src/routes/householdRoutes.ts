import { Router } from 'express';
import { HouseholdController } from '../controllers/householdController';
import { authenticate } from '../middleware/auth';

const router = Router();

// All routes require authentication
router.use(authenticate);

router.post('/', HouseholdController.createHousehold);
router.get('/', HouseholdController.getUserHouseholds);
router.get('/:id', HouseholdController.getHouseholdById);
router.put('/:id', HouseholdController.updateHousehold);
router.delete('/:id', HouseholdController.deleteHousehold);

// Member management
router.post('/:id/members', HouseholdController.addMember);
router.delete('/:id/members/:memberId', HouseholdController.removeMember);

export default router;
