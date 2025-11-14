import { Router } from 'express';
import authRoutes from './authRoutes';
import householdRoutes from './householdRoutes';
import waterUsageRoutes from './waterUsageRoutes';
import applianceRoutes from './applianceRoutes';
import aiRoutes from './aiRoutes';
import alertRoutes from './alertRoutes';

const router = Router();

// API routes
router.use('/auth', authRoutes);
router.use('/households', householdRoutes);
router.use('/water-usage', waterUsageRoutes);
router.use('/appliances', applianceRoutes);
router.use('/ai', aiRoutes);
router.use('/alerts', alertRoutes);

// Health check
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'WaterWise API is running',
    timestamp: new Date().toISOString(),
  });
});

export default router;
