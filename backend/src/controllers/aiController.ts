import { Request, Response } from 'express';
import Household from '../models/Household';
import AIPrediction from '../models/AIPrediction';
import { AppError } from '../middleware/errorHandler';
import { logger } from '../config/logger';
import { AIService } from '../services/aiService';

export class AIController {
  /**
   * Predict water usage
   */
  static async predictUsage(req: Request, res: Response): Promise<void> {
    try {
      const { householdId } = req.params;
      const { period = 'daily' } = req.body;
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
        throw new AppError('Not authorized to access this household', 403);
      }

      const prediction = await AIService.predictUsage(household._id, period);

      // Calculate period dates
      const now = new Date();
      const periodStart = new Date(now);
      const periodEnd = new Date(now);

      if (period === 'daily') {
        periodEnd.setDate(periodEnd.getDate() + 1);
      } else if (period === 'weekly') {
        periodEnd.setDate(periodEnd.getDate() + 7);
      } else if (period === 'monthly') {
        periodEnd.setMonth(periodEnd.getMonth() + 1);
      }

      // Save prediction
      const aiPrediction = await AIPrediction.create({
        household: household._id,
        predictionType: `${period}_usage`,
        predictedValue: prediction.predictedUsage,
        unit: 'liters',
        confidence: prediction.confidence,
        period: {
          start: periodStart,
          end: periodEnd,
        },
        recommendations: prediction.recommendations,
      });

      logger.info(`Usage prediction created for household ${householdId}: ${period}`);

      res.status(200).json({
        success: true,
        data: {
          prediction: aiPrediction,
        },
      });
    } catch (error: any) {
      logger.error('Predict usage error:', error);
      throw error;
    }
  }

  /**
   * Get bill estimate
   */
  static async getBillEstimate(req: Request, res: Response): Promise<void> {
    try {
      const { householdId } = req.params;
      const { ratePerLiter = 0.002 } = req.body;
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
        throw new AppError('Not authorized to access this household', 403);
      }

      const billEstimate = await AIService.estimateBill(household._id, ratePerLiter);

      // Save as prediction
      await AIPrediction.create({
        household: household._id,
        predictionType: 'bill_estimate',
        predictedValue: billEstimate.estimatedAmount,
        unit: billEstimate.currency,
        confidence: 0.9,
        period: billEstimate.period,
        metadata: {
          breakdown: billEstimate.breakdown,
        },
      });

      logger.info(`Bill estimate created for household ${householdId}`);

      res.status(200).json({
        success: true,
        data: {
          billEstimate,
        },
      });
    } catch (error: any) {
      logger.error('Bill estimate error:', error);
      throw error;
    }
  }

  /**
   * Generate water-saving recommendations
   */
  static async getRecommendations(req: Request, res: Response): Promise<void> {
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
        throw new AppError('Not authorized to access this household', 403);
      }

      const recommendations = await AIService.generateRecommendations(
        household._id,
        household.totalOccupants,
        household.propertyType
      );

      logger.info(`Recommendations generated for household ${householdId}`);

      res.status(200).json({
        success: true,
        data: {
          recommendations,
          householdInfo: {
            occupants: household.totalOccupants,
            propertyType: household.propertyType,
          },
        },
      });
    } catch (error: any) {
      logger.error('Recommendations error:', error);
      throw error;
    }
  }

  /**
   * Get prediction history
   */
  static async getPredictionHistory(req: Request, res: Response): Promise<void> {
    try {
      const { householdId } = req.params;
      const { type, limit = 20 } = req.query;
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
        throw new AppError('Not authorized to access this household', 403);
      }

      const query: any = { household: household._id };
      if (type) {
        query.predictionType = type;
      }

      const predictions = await AIPrediction.find(query)
        .sort({ createdAt: -1 })
        .limit(Number(limit));

      res.status(200).json({
        success: true,
        data: {
          predictions,
          count: predictions.length,
        },
      });
    } catch (error: any) {
      logger.error('Get prediction history error:', error);
      throw error;
    }
  }

  /**
   * Update prediction with actual value
   */
  static async updatePredictionActual(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { actualValue } = req.body;
      const userId = req.user?.userId;

      const prediction = await AIPrediction.findById(id);

      if (!prediction) {
        throw new AppError('Prediction not found', 404);
      }

      // Verify access through household
      const household = await Household.findById(prediction.household);
      if (!household) {
        throw new AppError('Household not found', 404);
      }

      const hasAccess =
        household.owner.toString() === userId ||
        household.members.some((member) => member.toString() === userId);

      if (!hasAccess) {
        throw new AppError('Not authorized to update this prediction', 403);
      }

      prediction.actualValue = actualValue;
      await prediction.save(); // This will trigger accuracy calculation

      logger.info(`Prediction updated with actual value: ${id}`);

      res.status(200).json({
        success: true,
        message: 'Prediction updated successfully',
        data: { prediction },
      });
    } catch (error: any) {
      logger.error('Update prediction error:', error);
      throw error;
    }
  }
}
