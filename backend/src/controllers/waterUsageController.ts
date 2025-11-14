import { Request, Response } from 'express';
import WaterUsageLog from '../models/WaterUsageLog';
import Household from '../models/Household';
import { AppError } from '../middleware/errorHandler';
import { logger } from '../config/logger';
import { AIService } from '../services/aiService';
import Alert from '../models/Alert';

export class WaterUsageController {
  /**
   * Log water usage
   */
  static async logUsage(req: Request, res: Response): Promise<void> {
    try {
      const { householdId, usage, unit, source, appliance, timestamp } = req.body;
      const userId = req.user?.userId;

      // Verify user has access to this household
      const household = await Household.findById(householdId);
      if (!household) {
        throw new AppError('Household not found', 404);
      }

      const hasAccess =
        household.owner.toString() === userId ||
        household.members.some((member) => member.toString() === userId);

      if (!hasAccess) {
        throw new AppError('Not authorized to log usage for this household', 403);
      }

      // Detect potential leak
      const leakDetection = await AIService.detectLeak(householdId, usage);

      const usageLog = await WaterUsageLog.create({
        household: householdId,
        timestamp: timestamp || new Date(),
        usage,
        unit,
        source,
        appliance,
        isAnomaly: leakDetection.isLeak,
        anomalyScore: leakDetection.anomalyScore,
      });

      // Create alert if leak detected
      if (leakDetection.isLeak) {
        await Alert.create({
          household: householdId,
          type: 'leak',
          severity: leakDetection.confidence > 0.8 ? 'critical' : 'high',
          title: 'Potential Water Leak Detected',
          message: `Unusual water usage detected: ${usage} ${unit}. ${leakDetection.reasons.join('. ')}`,
          metadata: {
            usage,
            anomalyScore: leakDetection.anomalyScore,
            confidence: leakDetection.confidence,
            recommendations: leakDetection.recommendations,
          },
        });

        logger.warn(`Leak detected for household ${householdId}: ${usage} ${unit}`);
      }

      res.status(201).json({
        success: true,
        message: 'Water usage logged successfully',
        data: {
          usageLog,
          leakDetection,
        },
      });
    } catch (error: any) {
      logger.error('Log usage error:', error);
      throw error;
    }
  }

  /**
   * Get usage logs for a household
   */
  static async getUsageLogs(req: Request, res: Response): Promise<void> {
    try {
      const { householdId } = req.params;
      const { startDate, endDate, source, limit = 100, page = 1 } = req.query;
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
        throw new AppError('Not authorized to view this household usage', 403);
      }

      const query: any = { household: householdId };

      if (startDate || endDate) {
        query.timestamp = {};
        if (startDate) query.timestamp.$gte = new Date(startDate as string);
        if (endDate) query.timestamp.$lte = new Date(endDate as string);
      }

      if (source) {
        query.source = source;
      }

      const skip = (Number(page) - 1) * Number(limit);

      const [logs, total] = await Promise.all([
        WaterUsageLog.find(query)
          .sort({ timestamp: -1 })
          .limit(Number(limit))
          .skip(skip)
          .populate('appliance', 'name type'),
        WaterUsageLog.countDocuments(query),
      ]);

      res.status(200).json({
        success: true,
        data: {
          logs,
          pagination: {
            total,
            page: Number(page),
            limit: Number(limit),
            pages: Math.ceil(total / Number(limit)),
          },
        },
      });
    } catch (error: any) {
      logger.error('Get usage logs error:', error);
      throw error;
    }
  }

  /**
   * Get usage statistics
   */
  static async getUsageStats(req: Request, res: Response): Promise<void> {
    try {
      const { householdId } = req.params;
      const { period = 'week' } = req.query;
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
        throw new AppError('Not authorized to view this household stats', 403);
      }

      const days = period === 'day' ? 1 : period === 'week' ? 7 : period === 'month' ? 30 : 7;
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);

      const stats = await WaterUsageLog.aggregate([
        {
          $match: {
            household: household._id,
            timestamp: { $gte: startDate },
          },
        },
        {
          $group: {
            _id: null,
            totalUsage: { $sum: '$usage' },
            avgUsage: { $avg: '$usage' },
            maxUsage: { $max: '$usage' },
            minUsage: { $min: '$usage' },
            anomalyCount: {
              $sum: { $cond: ['$isAnomaly', 1, 0] },
            },
            totalReadings: { $sum: 1 },
          },
        },
      ]);

      const bySource = await WaterUsageLog.aggregate([
        {
          $match: {
            household: household._id,
            timestamp: { $gte: startDate },
          },
        },
        {
          $group: {
            _id: '$source',
            totalUsage: { $sum: '$usage' },
            count: { $sum: 1 },
          },
        },
      ]);

      res.status(200).json({
        success: true,
        data: {
          period: days,
          statistics: stats[0] || {
            totalUsage: 0,
            avgUsage: 0,
            maxUsage: 0,
            minUsage: 0,
            anomalyCount: 0,
            totalReadings: 0,
          },
          bySource,
        },
      });
    } catch (error: any) {
      logger.error('Get usage stats error:', error);
      throw error;
    }
  }

  /**
   * Get daily usage trend
   */
  static async getDailyTrend(req: Request, res: Response): Promise<void> {
    try {
      const { householdId } = req.params;
      const { days = 30 } = req.query;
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
        throw new AppError('Not authorized to view this household trends', 403);
      }

      const startDate = new Date();
      startDate.setDate(startDate.getDate() - Number(days));

      const dailyTrend = await WaterUsageLog.aggregate([
        {
          $match: {
            household: household._id,
            timestamp: { $gte: startDate },
          },
        },
        {
          $group: {
            _id: {
              $dateToString: { format: '%Y-%m-%d', date: '$timestamp' },
            },
            totalUsage: { $sum: '$usage' },
            avgUsage: { $avg: '$usage' },
            count: { $sum: 1 },
            hasAnomaly: { $max: '$isAnomaly' },
          },
        },
        {
          $sort: { _id: 1 },
        },
      ]);

      res.status(200).json({
        success: true,
        data: {
          trend: dailyTrend,
          days: Number(days),
        },
      });
    } catch (error: any) {
      logger.error('Get daily trend error:', error);
      throw error;
    }
  }

  /**
   * Delete usage log
   */
  static async deleteUsageLog(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      const usageLog = await WaterUsageLog.findById(id);

      if (!usageLog) {
        throw new AppError('Usage log not found', 404);
      }

      // Verify access through household
      const household = await Household.findById(usageLog.household);
      if (!household || household.owner.toString() !== userId) {
        throw new AppError('Not authorized to delete this usage log', 403);
      }

      await WaterUsageLog.findByIdAndDelete(id);

      logger.info(`Usage log deleted: ${id} by user ${userId}`);

      res.status(200).json({
        success: true,
        message: 'Usage log deleted successfully',
      });
    } catch (error: any) {
      logger.error('Delete usage log error:', error);
      throw error;
    }
  }
}
