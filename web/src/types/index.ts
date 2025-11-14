export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role: 'user' | 'admin';
  households: string[];
}

export interface Household {
  _id: string;
  name: string;
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  owner: User | string;
  members: (User | string)[];
  waterSources: string[];
  totalOccupants: number;
  propertyType: 'house' | 'apartment' | 'condo' | 'other';
  squareFootage?: number;
  createdAt: string;
  updatedAt: string;
}

export interface WaterUsageLog {
  _id: string;
  household: string;
  timestamp: string;
  usage: number;
  unit: 'liters' | 'gallons' | 'cubic_meters';
  source: 'municipal' | 'well' | 'rainwater' | 'other';
  appliance?: string;
  isAnomaly: boolean;
  anomalyScore?: number;
  createdAt: string;
}

export interface Appliance {
  _id: string;
  household: string;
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
  createdAt: string;
  updatedAt: string;
}

export interface Alert {
  _id: string;
  household: string;
  type: 'leak' | 'high_usage' | 'schedule' | 'bill_estimate' | 'recommendation';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  message: string;
  metadata?: Record<string, any>;
  isRead: boolean;
  isResolved: boolean;
  createdAt: string;
  resolvedAt?: string;
}

export interface Prediction {
  _id: string;
  household: string;
  predictionType: 'daily_usage' | 'weekly_usage' | 'monthly_usage' | 'leak_probability' | 'bill_estimate';
  predictedValue: number;
  unit?: string;
  confidence: number;
  period: {
    start: string;
    end: string;
  };
  actualValue?: number;
  accuracy?: number;
  recommendations?: string[];
  metadata?: Record<string, any>;
  createdAt: string;
}

export interface UsageStats {
  totalUsage: number;
  avgUsage: number;
  maxUsage: number;
  minUsage: number;
  anomalyCount: number;
  totalReadings: number;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
    token: string;
  };
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}
