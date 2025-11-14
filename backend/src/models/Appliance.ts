import mongoose, { Schema } from 'mongoose';
import { IAppliance } from '../types';

const applianceSchema = new Schema<IAppliance>(
  {
    household: {
      type: Schema.Types.ObjectId,
      ref: 'Household',
      required: [true, 'Household is required'],
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Appliance name is required'],
      trim: true,
    },
    type: {
      type: String,
      enum: ['washing_machine', 'dishwasher', 'shower', 'toilet', 'irrigation', 'pump', 'other'],
      required: [true, 'Appliance type is required'],
    },
    brand: {
      type: String,
      trim: true,
    },
    model: {
      type: String,
      trim: true,
    },
    averageUsagePerCycle: {
      type: Number,
      required: [true, 'Average usage per cycle is required'],
      min: [0, 'Average usage cannot be negative'],
    },
    unit: {
      type: String,
      enum: ['liters', 'gallons'],
      default: 'liters',
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    schedule: {
      enabled: {
        type: Boolean,
        default: false,
      },
      days: {
        type: [Number],
        validate: {
          validator: function (days: number[]) {
            return days.every((day) => day >= 0 && day <= 6);
          },
          message: 'Days must be between 0 (Sunday) and 6 (Saturday)',
        },
      },
      startTime: {
        type: String,
        match: [/^([01]\d|2[0-3]):([0-5]\d)$/, 'Start time must be in HH:MM format'],
      },
      duration: {
        type: Number,
        min: [1, 'Duration must be at least 1 minute'],
      },
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
applianceSchema.index({ household: 1, type: 1 });
applianceSchema.index({ household: 1, isActive: 1 });

export default mongoose.model<IAppliance>('Appliance', applianceSchema);
