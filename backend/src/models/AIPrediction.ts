import mongoose, { Schema } from 'mongoose';
import { IAIPrediction } from '../types';

const aiPredictionSchema = new Schema<IAIPrediction>(
  {
    household: {
      type: Schema.Types.ObjectId,
      ref: 'Household',
      required: [true, 'Household is required'],
      index: true,
    },
    predictionType: {
      type: String,
      enum: ['daily_usage', 'weekly_usage', 'monthly_usage', 'leak_probability', 'bill_estimate'],
      required: [true, 'Prediction type is required'],
    },
    predictedValue: {
      type: Number,
      required: [true, 'Predicted value is required'],
    },
    unit: {
      type: String,
    },
    confidence: {
      type: Number,
      required: [true, 'Confidence is required'],
      min: [0, 'Confidence cannot be negative'],
      max: [1, 'Confidence cannot exceed 1'],
    },
    period: {
      start: {
        type: Date,
        required: [true, 'Period start date is required'],
      },
      end: {
        type: Date,
        required: [true, 'Period end date is required'],
      },
    },
    actualValue: {
      type: Number,
    },
    accuracy: {
      type: Number,
      min: [0, 'Accuracy cannot be negative'],
      max: [1, 'Accuracy cannot exceed 1'],
    },
    recommendations: [
      {
        type: String,
      },
    ],
    metadata: {
      type: Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

// Compound indexes for efficient queries
aiPredictionSchema.index({ household: 1, predictionType: 1, createdAt: -1 });
aiPredictionSchema.index({ household: 1, 'period.start': 1, 'period.end': 1 });

// Calculate accuracy when actualValue is set
aiPredictionSchema.pre('save', function (next) {
  if (this.isModified('actualValue') && this.actualValue !== undefined) {
    const error = Math.abs(this.predictedValue - this.actualValue);
    const meanValue = (this.predictedValue + this.actualValue) / 2;
    this.accuracy = meanValue > 0 ? 1 - error / meanValue : 0;
    this.accuracy = Math.max(0, Math.min(1, this.accuracy));
  }
  next();
});

export default mongoose.model<IAIPrediction>('AIPrediction', aiPredictionSchema);
