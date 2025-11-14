import mongoose, { Schema } from 'mongoose';
import { IWaterUsageLog } from '../types';

const waterUsageLogSchema = new Schema<IWaterUsageLog>(
  {
    household: {
      type: Schema.Types.ObjectId,
      ref: 'Household',
      required: [true, 'Household is required'],
      index: true,
    },
    timestamp: {
      type: Date,
      required: [true, 'Timestamp is required'],
      default: Date.now,
      index: true,
    },
    usage: {
      type: Number,
      required: [true, 'Usage amount is required'],
      min: [0, 'Usage cannot be negative'],
    },
    unit: {
      type: String,
      enum: ['liters', 'gallons', 'cubic_meters'],
      default: 'liters',
      required: true,
    },
    source: {
      type: String,
      enum: ['municipal', 'well', 'rainwater', 'other'],
      default: 'municipal',
      required: true,
    },
    appliance: {
      type: Schema.Types.ObjectId,
      ref: 'Appliance',
    },
    isAnomaly: {
      type: Boolean,
      default: false,
      index: true,
    },
    anomalyScore: {
      type: Number,
      min: [0, 'Anomaly score cannot be negative'],
      max: [1, 'Anomaly score cannot exceed 1'],
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

// Compound indexes for efficient time-series queries
waterUsageLogSchema.index({ household: 1, timestamp: -1 });
waterUsageLogSchema.index({ household: 1, isAnomaly: 1, timestamp: -1 });
waterUsageLogSchema.index({ household: 1, source: 1, timestamp: -1 });

// Time-series collection optimization (MongoDB 5.0+)
// Uncomment if using MongoDB 5.0 or later
// waterUsageLogSchema.set('timeseries', {
//   timeField: 'timestamp',
//   metaField: 'household',
//   granularity: 'hours'
// });

export default mongoose.model<IWaterUsageLog>('WaterUsageLog', waterUsageLogSchema);
