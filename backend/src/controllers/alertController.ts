import { Request, Response } from 'express';
import Alert from '../models/Alert';
import Household from '../models/Household';
import { AppError } from '../middleware/errorHandler';
import { logger } from '../config/logger';

export class AlertController {
  /**
   * Get all alerts for a household
   */
  static async getHouseholdAlerts(req: Request, res: Response): Promise<void> {
    try {
      const { householdId } = req.params;
      const { isRead, isResolved, type, severity, limit = 50, page = 1 } = req.query;
      const userId = req.user?.userId;

      // Verify access
      const household = await Household.findById(householdId);
      if (!household) {
        throw new AppError('Household not found', 404);
      }

      const hasAccess =
        household.owner.toString() === userId ||
        household.members.some((member) => member.toString() === userId);

      if (!hasAccess) {
        throw new AppError('Not authorized to view alerts for this household', 403);
      }

      const query: any = { household: householdId };

      if (isRead !== undefined) {
        query.isRead = isRead === 'true';
      }

      if (isResolved !== undefined) {
        query.isResolved = isResolved === 'true';
      }

      if (type) {
        query.type = type;
      }

      if (severity) {
        query.severity = severity;
      }

      const skip = (Number(page) - 1) * Number(limit);

      const [alerts, total] = await Promise.all([
        Alert.find(query)
          .sort({ createdAt: -1 })
          .limit(Number(limit))
          .skip(skip),
        Alert.countDocuments(query),
      ]);

      res.status(200).json({
        success: true,
        data: {
          alerts,
          pagination: {
            total,
            page: Number(page),
            limit: Number(limit),
            pages: Math.ceil(total / Number(limit)),
          },
        },
      });
    } catch (error: any) {
      logger.error('Get household alerts error:', error);
      throw error;
    }
  }

  /**
   * Get alert by ID
   */
  static async getAlertById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      const alert = await Alert.findById(id);

      if (!alert) {
        throw new AppError('Alert not found', 404);
      }

      // Verify access through household
      const household = await Household.findById(alert.household);
      if (!household) {
        throw new AppError('Household not found', 404);
      }

      const hasAccess =
        household.owner.toString() === userId ||
        household.members.some((member) => member.toString() === userId);

      if (!hasAccess) {
        throw new AppError('Not authorized to view this alert', 403);
      }

      res.status(200).json({
        success: true,
        data: { alert },
      });
    } catch (error: any) {
      logger.error('Get alert error:', error);
      throw error;
    }
  }

  /**
   * Mark alert as read
   */
  static async markAsRead(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      const alert = await Alert.findById(id);

      if (!alert) {
        throw new AppError('Alert not found', 404);
      }

      // Verify access
      const household = await Household.findById(alert.household);
      if (!household) {
        throw new AppError('Household not found', 404);
      }

      const hasAccess =
        household.owner.toString() === userId ||
        household.members.some((member) => member.toString() === userId);

      if (!hasAccess) {
        throw new AppError('Not authorized to update this alert', 403);
      }

      alert.isRead = true;
      await alert.save();

      logger.info(`Alert marked as read: ${id} by user ${userId}`);

      res.status(200).json({
        success: true,
        message: 'Alert marked as read',
        data: { alert },
      });
    } catch (error: any) {
      logger.error('Mark as read error:', error);
      throw error;
    }
  }

  /**
   * Mark multiple alerts as read
   */
  static async markMultipleAsRead(req: Request, res: Response): Promise<void> {
    try {
      const { alertIds } = req.body;
      const userId = req.user?.userId;

      if (!Array.isArray(alertIds) || alertIds.length === 0) {
        throw new AppError('Alert IDs must be a non-empty array', 400);
      }

      // Get alerts
      const alerts = await Alert.find({ _id: { $in: alertIds } });

      // Verify access for all alerts
      for (const alert of alerts) {
        const household = await Household.findById(alert.household);
        if (!household) continue;

        const hasAccess =
          household.owner.toString() === userId ||
          household.members.some((member) => member.toString() === userId);

        if (!hasAccess) {
          throw new AppError('Not authorized to update some alerts', 403);
        }
      }

      // Update all alerts
      await Alert.updateMany({ _id: { $in: alertIds } }, { isRead: true });

      logger.info(`Multiple alerts marked as read by user ${userId}`);

      res.status(200).json({
        success: true,
        message: `${alertIds.length} alerts marked as read`,
      });
    } catch (error: any) {
      logger.error('Mark multiple as read error:', error);
      throw error;
    }
  }

  /**
   * Resolve alert
   */
  static async resolveAlert(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      const alert = await Alert.findById(id);

      if (!alert) {
        throw new AppError('Alert not found', 404);
      }

      // Verify access
      const household = await Household.findById(alert.household);
      if (!household) {
        throw new AppError('Household not found', 404);
      }

      const hasAccess =
        household.owner.toString() === userId ||
        household.members.some((member) => member.toString() === userId);

      if (!hasAccess) {
        throw new AppError('Not authorized to resolve this alert', 403);
      }

      alert.isResolved = true;
      alert.isRead = true;
      await alert.save();

      logger.info(`Alert resolved: ${id} by user ${userId}`);

      res.status(200).json({
        success: true,
        message: 'Alert resolved successfully',
        data: { alert },
      });
    } catch (error: any) {
      logger.error('Resolve alert error:', error);
      throw error;
    }
  }

  /**
   * Delete alert
   */
  static async deleteAlert(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      const alert = await Alert.findById(id);

      if (!alert) {
        throw new AppError('Alert not found', 404);
      }

      // Verify access
      const household = await Household.findById(alert.household);
      if (!household || household.owner.toString() !== userId) {
        throw new AppError('Only household owner can delete alerts', 403);
      }

      await Alert.findByIdAndDelete(id);

      logger.info(`Alert deleted: ${id} by user ${userId}`);

      res.status(200).json({
        success: true,
        message: 'Alert deleted successfully',
      });
    } catch (error: any) {
      logger.error('Delete alert error:', error);
      throw error;
    }
  }

  /**
   * Get alert statistics
   */
  static async getAlertStats(req: Request, res: Response): Promise<void> {
    try {
      const { householdId } = req.params;
      const userId = req.user?.userId;

      // Verify access
      const household = await Household.findById(householdId);
      if (!household) {
        throw new AppError('Household not found', 404);
      }

      const hasAccess =
        household.owner.toString() === userId ||
        household.members.some((member) => member.toString() === userId);

      if (!hasAccess) {
        throw new AppError('Not authorized to view stats for this household', 403);
      }

      const [total, unread, unresolved, byType, bySeverity] = await Promise.all([
        Alert.countDocuments({ household: householdId }),
        Alert.countDocuments({ household: householdId, isRead: false }),
        Alert.countDocuments({ household: householdId, isResolved: false }),
        Alert.aggregate([
          { $match: { household: household._id } },
          { $group: { _id: '$type', count: { $sum: 1 } } },
        ]),
        Alert.aggregate([
          { $match: { household: household._id } },
          { $group: { _id: '$severity', count: { $sum: 1 } } },
        ]),
      ]);

      res.status(200).json({
        success: true,
        data: {
          total,
          unread,
          unresolved,
          byType,
          bySeverity,
        },
      });
    } catch (error: any) {
      logger.error('Get alert stats error:', error);
      throw error;
    }
  }
}
