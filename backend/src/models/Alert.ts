import mongoose, { Schema } from 'mongoose';
import { IAlert } from '../types';

const alertSchema = new Schema<IAlert>(
  {
    household: {
      type: Schema.Types.ObjectId,
      ref: 'Household',
      required: [true, 'Household is required'],
      index: true,
    },
    type: {
      type: String,
      enum: ['leak', 'high_usage', 'schedule', 'bill_estimate', 'recommendation'],
      required: [true, 'Alert type is required'],
    },
    severity: {
      type: String,
      enum: ['low', 'medium', 'high', 'critical'],
      required: [true, 'Severity is required'],
      default: 'medium',
    },
    title: {
      type: String,
      required: [true, 'Alert title is required'],
      trim: true,
    },
    message: {
      type: String,
      required: [true, 'Alert message is required'],
    },
    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
    isResolved: {
      type: Boolean,
      default: false,
      index: true,
    },
    resolvedAt: {
      type: Date,
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

// Compound indexes for efficient queries
alertSchema.index({ household: 1, isRead: 1, createdAt: -1 });
alertSchema.index({ household: 1, type: 1, isResolved: 1 });
alertSchema.index({ household: 1, severity: 1, createdAt: -1 });

// Auto-set resolvedAt when isResolved changes to true
alertSchema.pre('save', function (next) {
  if (this.isModified('isResolved') && this.isResolved && !this.resolvedAt) {
    this.resolvedAt = new Date();
  }
  next();
});

export default mongoose.model<IAlert>('Alert', alertSchema);
