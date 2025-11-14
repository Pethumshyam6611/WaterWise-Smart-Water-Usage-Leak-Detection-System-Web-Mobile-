import { Request, Response } from 'express';
import Household from '../models/Household';
import User from '../models/User';
import { AppError } from '../middleware/errorHandler';
import { logger } from '../config/logger';

export class HouseholdController {
  /**
   * Create a new household
   */
  static async createHousehold(req: Request, res: Response): Promise<void> {
    try {
      const { name, address, waterSources, totalOccupants, propertyType, squareFootage } =
        req.body;
      const userId = req.user?.userId;

      const household = await Household.create({
        name,
        address,
        owner: userId,
        members: [userId],
        waterSources,
        totalOccupants,
        propertyType,
        squareFootage,
      });

      // Add household to user's households array
      await User.findByIdAndUpdate(userId, {
        $push: { households: household._id },
      });

      logger.info(`Household created: ${name} by user ${userId}`);

      res.status(201).json({
        success: true,
        message: 'Household created successfully',
        data: { household },
      });
    } catch (error: any) {
      logger.error('Create household error:', error);
      throw error;
    }
  }

  /**
   * Get all households for current user
   */
  static async getUserHouseholds(req: Request, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;

      const households = await Household.find({
        $or: [{ owner: userId }, { members: userId }],
      }).populate('owner members', 'firstName lastName email');

      res.status(200).json({
        success: true,
        data: { households, count: households.length },
      });
    } catch (error: any) {
      logger.error('Get households error:', error);
      throw error;
    }
  }

  /**
   * Get household by ID
   */
  static async getHouseholdById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      const household = await Household.findById(id).populate(
        'owner members',
        'firstName lastName email'
      );

      if (!household) {
        throw new AppError('Household not found', 404);
      }

      // Check if user has access to this household
      const hasAccess =
        household.owner._id.toString() === userId ||
        household.members.some((member: any) => member._id.toString() === userId);

      if (!hasAccess) {
        throw new AppError('Not authorized to access this household', 403);
      }

      res.status(200).json({
        success: true,
        data: { household },
      });
    } catch (error: any) {
      logger.error('Get household error:', error);
      throw error;
    }
  }

  /**
   * Update household
   */
  static async updateHousehold(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;
      const updates = req.body;

      const household = await Household.findById(id);

      if (!household) {
        throw new AppError('Household not found', 404);
      }

      // Only owner can update household
      if (household.owner.toString() !== userId) {
        throw new AppError('Only household owner can update details', 403);
      }

      const updatedHousehold = await Household.findByIdAndUpdate(id, updates, {
        new: true,
        runValidators: true,
      });

      logger.info(`Household updated: ${id} by user ${userId}`);

      res.status(200).json({
        success: true,
        message: 'Household updated successfully',
        data: { household: updatedHousehold },
      });
    } catch (error: any) {
      logger.error('Update household error:', error);
      throw error;
    }
  }

  /**
   * Delete household
   */
  static async deleteHousehold(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.userId;

      const household = await Household.findById(id);

      if (!household) {
        throw new AppError('Household not found', 404);
      }

      // Only owner can delete household
      if (household.owner.toString() !== userId) {
        throw new AppError('Only household owner can delete the household', 403);
      }

      await Household.findByIdAndDelete(id);

      // Remove household from all members' households array
      await User.updateMany(
        { households: id },
        { $pull: { households: id } }
      );

      logger.info(`Household deleted: ${id} by user ${userId}`);

      res.status(200).json({
        success: true,
        message: 'Household deleted successfully',
      });
    } catch (error: any) {
      logger.error('Delete household error:', error);
      throw error;
    }
  }

  /**
   * Add member to household
   */
  static async addMember(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { email } = req.body;
      const userId = req.user?.userId;

      const household = await Household.findById(id);

      if (!household) {
        throw new AppError('Household not found', 404);
      }

      // Only owner can add members
      if (household.owner.toString() !== userId) {
        throw new AppError('Only household owner can add members', 403);
      }

      const memberUser = await User.findOne({ email: email.toLowerCase() });

      if (!memberUser) {
        throw new AppError('User not found with this email', 404);
      }

      // Check if already a member
      if (household.members.includes(memberUser._id)) {
        throw new AppError('User is already a member of this household', 400);
      }

      household.members.push(memberUser._id);
      await household.save();

      memberUser.households.push(household._id);
      await memberUser.save();

      logger.info(`Member added to household: ${email} to ${id}`);

      res.status(200).json({
        success: true,
        message: 'Member added successfully',
        data: { household },
      });
    } catch (error: any) {
      logger.error('Add member error:', error);
      throw error;
    }
  }

  /**
   * Remove member from household
   */
  static async removeMember(req: Request, res: Response): Promise<void> {
    try {
      const { id, memberId } = req.params;
      const userId = req.user?.userId;

      const household = await Household.findById(id);

      if (!household) {
        throw new AppError('Household not found', 404);
      }

      // Only owner can remove members
      if (household.owner.toString() !== userId) {
        throw new AppError('Only household owner can remove members', 403);
      }

      // Cannot remove owner
      if (household.owner.toString() === memberId) {
        throw new AppError('Cannot remove household owner', 400);
      }

      household.members = household.members.filter(
        (member) => member.toString() !== memberId
      );
      await household.save();

      await User.findByIdAndUpdate(memberId, {
        $pull: { households: id },
      });

      logger.info(`Member removed from household: ${memberId} from ${id}`);

      res.status(200).json({
        success: true,
        message: 'Member removed successfully',
      });
    } catch (error: any) {
      logger.error('Remove member error:', error);
      throw error;
    }
  }
}
