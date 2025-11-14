import mongoose, { Schema } from 'mongoose';
import { IHousehold } from '../types';

const householdSchema = new Schema<IHousehold>(
  {
    name: {
      type: String,
      required: [true, 'Household name is required'],
      trim: true,
    },
    address: {
      street: {
        type: String,
        required: [true, 'Street address is required'],
      },
      city: {
        type: String,
        required: [true, 'City is required'],
      },
      state: {
        type: String,
        required: [true, 'State is required'],
      },
      zipCode: {
        type: String,
        required: [true, 'Zip code is required'],
      },
      country: {
        type: String,
        required: [true, 'Country is required'],
        default: 'USA',
      },
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Owner is required'],
    },
    members: [
      {
        type: Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    waterSources: [
      {
        type: String,
        enum: ['municipal', 'well', 'rainwater', 'other'],
      },
    ],
    totalOccupants: {
      type: Number,
      required: [true, 'Total occupants is required'],
      min: [1, 'At least 1 occupant is required'],
    },
    propertyType: {
      type: String,
      enum: ['house', 'apartment', 'condo', 'other'],
      required: [true, 'Property type is required'],
    },
    squareFootage: {
      type: Number,
      min: [0, 'Square footage cannot be negative'],
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
householdSchema.index({ owner: 1 });
householdSchema.index({ members: 1 });

export default mongoose.model<IHousehold>('Household', householdSchema);
