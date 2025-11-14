import { Document, Types } from 'mongoose';

export interface IUser extends Document {
  _id: Types.ObjectId;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: 'user' | 'admin';
  households: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

export interface IHousehold extends Document {
  _id: Types.ObjectId;
  name: string;
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  owner: Types.ObjectId;
  members: Types.ObjectId[];
  waterSources: string[];
  totalOccupants: number;
  propertyType: 'house' | 'apartment' | 'condo' | 'other';
  squareFootage?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface IWaterUsageLog extends Document {
  _id: Types.ObjectId;
  household: Types.ObjectId;
  timestamp: Date;
  usage: number;
  unit: 'liters' | 'gallons' | 'cubic_meters';
  source: 'municipal' | 'well' | 'rainwater' | 'other';
  appliance?: Types.ObjectId;
  isAnomaly: boolean;
  anomalyScore?: number;
  createdAt: Date;
}

export interface IAppliance extends Document {
  _id: Types.ObjectId;
  household: Types.ObjectId;
  name: string;
  type: 'washing_machine' | 'dishwasher' | 'shower' | 'toilet' | 'irrigation' | 'pump' | 'other';
  brand?: string;
  model?: string;
  averageUsagePerCycle: number;
  unit: 'liters' | 'gallons';
  isActive: boolean;
  schedule?: {
    enabled: boolean;
    days: number[];
    startTime: string;
    duration: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface IAlert extends Document {
  _id: Types.ObjectId;
  household: Types.ObjectId;
  type: 'leak' | 'high_usage' | 'schedule' | 'bill_estimate' | 'recommendation';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  message: string;
  metadata?: Record<string, any>;
  isRead: boolean;
  isResolved: boolean;
  createdAt: Date;
  resolvedAt?: Date;
}

export interface IAIPrediction extends Document {
  _id: Types.ObjectId;
  household: Types.ObjectId;
  predictionType: 'daily_usage' | 'weekly_usage' | 'monthly_usage' | 'leak_probability' | 'bill_estimate';
  predictedValue: number;
  unit?: string;
  confidence: number;
  period: {
    start: Date;
    end: Date;
  };
  actualValue?: number;
  accuracy?: number;
  recommendations?: string[];
  metadata?: Record<string, any>;
  createdAt: Date;
}

export interface JWTPayload {
  userId: string;
  email: string;
  role: string;
}

export interface LeakDetectionResult {
  isLeak: boolean;
  confidence: number;
  anomalyScore: number;
  reasons: string[];
  recommendations: string[];
}

export interface UsagePrediction {
  predictedUsage: number;
  period: string;
  confidence: number;
  recommendations: string[];
}

export interface BillEstimate {
  estimatedAmount: number;
  currency: string;
  period: {
    start: Date;
    end: Date;
  };
  breakdown: {
    baseCharge: number;
    usageCharge: number;
    taxes: number;
  };
}
