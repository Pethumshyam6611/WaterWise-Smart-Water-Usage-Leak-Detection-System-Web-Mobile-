import { Request, Response } from 'express';
import Appliance from '../models/Appliance';
import Household from '../models/Household';
import { AppError } from '../middleware/errorHandler';
import { logger } from '../config/logger';

export class ApplianceController {
  /**
   * Create a new appliance
   */
  static async createAppliance(req: Request, res: Response): Promise<void> {
    try {
      const {
        householdId,
        name,
        type,
        brand,
        model,
        averageUsagePerCycle,
        unit,
        schedule,
      } = req.body;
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
        throw new AppError('Not authorized to add appliances to this household', 403);
      }

      const appliance = await Appliance.create({
        household: householdId,
        name,
        type,
        brand,
        model,
        averageUsagePerCycle,
        unit,
        schedule,
      });

      logger.info(`Appliance created: ${name} for household ${householdId}`);

      res.status(201).json({
        success: true,
        message: 'Appliance added successfully',
        data: { appliance },
      });
    } catch (error: any) {
      logger.error('Create appliance error:', error);
      throw error;
    }
  }

  /**
   * Get all appliances for a household
   */
  static async getHouseholdAppliances(req: Request, res: Response): Promise<void> {
    try {
      const { householdId } = req.params;
      const { type, isActive } = req.query;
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
        throw new AppError('Not authorized to view appliances for this household', 403);
      }

      const query: any = { household: householdId };

      if (type) {
        query.type = type;
      }

      if (isActive !== undefined) {
        query.isActive = isActive === 'true';
      }

      const appliances = await Appliance.find(query).sort({ createdAt: -1 });

      res.status(200).json({
        success: true,
        data: {
          appliances,
          count: appliances.length,
        },
      });
    } catch (error: any) {
      logger.error('Get appliances error:', error);
      throw error;
    }
  }

  /**
   * Get appliance by ID
   */
  static async getApplianceById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      const appliance = await Appliance.findById(id);

      if (!appliance) {
        throw new AppError('Appliance not found', 404);
      }

      // Verify access through household
      const household = await Household.findById(appliance.household);
      if (!household) {
        throw new AppError('Household not found', 404);
      }

      const hasAccess =
        household.owner.toString() === userId ||
        household.members.some((member) => member.toString() === userId);

      if (!hasAccess) {
        throw new AppError('Not authorized to view this appliance', 403);
      }

      res.status(200).json({
        success: true,
        data: { appliance },
      });
    } catch (error: any) {
      logger.error('Get appliance error:', error);
      throw error;
    }
  }

  /**
   * Update appliance
   */
  static async updateAppliance(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const updates = req.body;
      const userId = req.user?.userId;

      const appliance = await Appliance.findById(id);

      if (!appliance) {
        throw new AppError('Appliance not found', 404);
      }

      // Verify access through household
      const household = await Household.findById(appliance.household);
      if (!household) {
        throw new AppError('Household not found', 404);
      }

      const hasAccess =
        household.owner.toString() === userId ||
        household.members.some((member) => member.toString() === userId);

      if (!hasAccess) {
        throw new AppError('Not authorized to update this appliance', 403);
      }

      // Don't allow changing household
      delete updates.household;

      const updatedAppliance = await Appliance.findByIdAndUpdate(id, updates, {
        new: true,
        runValidators: true,
      });

      logger.info(`Appliance updated: ${id} by user ${userId}`);

      res.status(200).json({
        success: true,
        message: 'Appliance updated successfully',
        data: { appliance: updatedAppliance },
      });
    } catch (error: any) {
      logger.error('Update appliance error:', error);
      throw error;
    }
  }

  /**
   * Delete appliance
   */
  static async deleteAppliance(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      const appliance = await Appliance.findById(id);

      if (!appliance) {
        throw new AppError('Appliance not found', 404);
      }

      // Verify access through household
      const household = await Household.findById(appliance.household);
      if (!household || household.owner.toString() !== userId) {
        throw new AppError('Only household owner can delete appliances', 403);
      }

      await Appliance.findByIdAndDelete(id);

      logger.info(`Appliance deleted: ${id} by user ${userId}`);

      res.status(200).json({
        success: true,
        message: 'Appliance deleted successfully',
      });
    } catch (error: any) {
      logger.error('Delete appliance error:', error);
      throw error;
    }
  }

  /**
   * Toggle appliance active status
   */
  static async toggleActive(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      const appliance = await Appliance.findById(id);

      if (!appliance) {
        throw new AppError('Appliance not found', 404);
      }

      // Verify access through household
      const household = await Household.findById(appliance.household);
      if (!household) {
        throw new AppError('Household not found', 404);
      }

      const hasAccess =
        household.owner.toString() === userId ||
        household.members.some((member) => member.toString() === userId);

      if (!hasAccess) {
        throw new AppError('Not authorized to update this appliance', 403);
      }

      appliance.isActive = !appliance.isActive;
      await appliance.save();

      logger.info(`Appliance active status toggled: ${id} to ${appliance.isActive}`);

      res.status(200).json({
        success: true,
        message: `Appliance ${appliance.isActive ? 'activated' : 'deactivated'}`,
        data: { appliance },
      });
    } catch (error: any) {
      logger.error('Toggle active error:', error);
      throw error;
    }
  }

  /**
   * Update appliance schedule
   */
  static async updateSchedule(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { schedule } = req.body;
      const userId = req.user?.userId;

      const appliance = await Appliance.findById(id);

      if (!appliance) {
        throw new AppError('Appliance not found', 404);
      }

      // Verify access through household
      const household = await Household.findById(appliance.household);
      if (!household) {
        throw new AppError('Household not found', 404);
      }

      const hasAccess =
        household.owner.toString() === userId ||
        household.members.some((member) => member.toString() === userId);

      if (!hasAccess) {
        throw new AppError('Not authorized to update this appliance schedule', 403);
      }

      appliance.schedule = schedule;
      await appliance.save();

      logger.info(`Appliance schedule updated: ${id}`);

      res.status(200).json({
        success: true,
        message: 'Schedule updated successfully',
        data: { appliance },
      });
    } catch (error: any) {
      logger.error('Update schedule error:', error);
      throw error;
    }
  }
}
