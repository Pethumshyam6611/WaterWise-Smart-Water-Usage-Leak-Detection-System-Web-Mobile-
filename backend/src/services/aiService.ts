import { GoogleGenerativeAI } from '@google/generative-ai';
import { logger } from '../config/logger';
import { LeakDetectionResult, UsagePrediction, BillEstimate } from '../types';
import WaterUsageLog from '../models/WaterUsageLog';
import { Types } from 'mongoose';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

export class AIService {
  /**
   * Detect potential leaks based on usage patterns
   */
  static async detectLeak(
    householdId: Types.ObjectId,
    currentUsage: number,
    timeWindow: number = 7
  ): Promise<LeakDetectionResult> {
    try {
      // Get historical data
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - timeWindow);

      const historicalData = await WaterUsageLog.find({
        household: householdId,
        timestamp: { $gte: startDate },
      })
        .sort({ timestamp: -1 })
        .limit(100)
        .lean();

      if (historicalData.length === 0) {
        return {
          isLeak: false,
          confidence: 0,
          anomalyScore: 0,
          reasons: ['Insufficient historical data'],
          recommendations: ['Continue monitoring water usage'],
        };
      }

      // Calculate statistics
      const usageValues = historicalData.map((log) => log.usage);
      const mean = usageValues.reduce((a, b) => a + b, 0) / usageValues.length;
      const variance =
        usageValues.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) /
        usageValues.length;
      const stdDev = Math.sqrt(variance);

      // Calculate Z-score for anomaly detection
      const zScore = stdDev > 0 ? Math.abs((currentUsage - mean) / stdDev) : 0;
      const anomalyScore = Math.min(zScore / 3, 1); // Normalize to 0-1

      const threshold = parseFloat(process.env.LEAK_DETECTION_THRESHOLD || '1.5');
      const isAnomaly = zScore > threshold;

      // Use Gemini AI for intelligent analysis
      const prompt = `Analyze this water usage data for potential leaks:

Current Usage: ${currentUsage} liters
Average Usage (last ${timeWindow} days): ${mean.toFixed(2)} liters
Standard Deviation: ${stdDev.toFixed(2)} liters
Z-Score: ${zScore.toFixed(2)}
Anomaly Detected: ${isAnomaly}

Historical usage pattern (last 10 readings): ${usageValues.slice(0, 10).join(', ')} liters

Based on this data, provide:
1. Assessment of leak probability (true/false)
2. Confidence level (0-1)
3. Specific reasons for the assessment
4. Actionable recommendations

Respond in JSON format:
{
  "isLeak": boolean,
  "confidence": number,
  "reasons": ["reason1", "reason2"],
  "recommendations": ["rec1", "rec2"]
}`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      // Parse AI response
      let aiResult;
      try {
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        aiResult = jsonMatch ? JSON.parse(jsonMatch[0]) : null;
      } catch (parseError) {
        logger.warn('Failed to parse AI response, using statistical analysis');
        aiResult = null;
      }

      return {
        isLeak: aiResult?.isLeak ?? isAnomaly,
        confidence: aiResult?.confidence ?? (isAnomaly ? 0.7 : 0.3),
        anomalyScore,
        reasons: aiResult?.reasons ?? [
          isAnomaly
            ? `Usage is ${zScore.toFixed(1)} standard deviations above normal`
            : 'Usage is within normal range',
        ],
        recommendations: aiResult?.recommendations ?? [
          isAnomaly
            ? 'Check all faucets, toilets, and pipes for leaks'
            : 'Continue regular monitoring',
        ],
      };
    } catch (error) {
      logger.error('Leak detection error:', error);
      throw new Error('Failed to analyze leak detection');
    }
  }

  /**
   * Predict future water usage
   */
  static async predictUsage(
    householdId: Types.ObjectId,
    period: 'daily' | 'weekly' | 'monthly'
  ): Promise<UsagePrediction> {
    try {
      const daysToAnalyze = period === 'daily' ? 30 : period === 'weekly' ? 60 : 90;
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - daysToAnalyze);

      const historicalData = await WaterUsageLog.find({
        household: householdId,
        timestamp: { $gte: startDate },
      })
        .sort({ timestamp: -1 })
        .lean();

      if (historicalData.length === 0) {
        throw new Error('Insufficient data for prediction');
      }

      // Calculate daily averages
      const dailyUsage: { [key: string]: number } = {};
      historicalData.forEach((log) => {
        const date = log.timestamp.toISOString().split('T')[0];
        dailyUsage[date] = (dailyUsage[date] || 0) + log.usage;
      });

      const dailyValues = Object.values(dailyUsage);
      const avgDaily = dailyValues.reduce((a, b) => a + b, 0) / dailyValues.length;

      const prompt = `Predict water usage based on historical data:

Period: ${period}
Historical Data (last ${daysToAnalyze} days):
- Average daily usage: ${avgDaily.toFixed(2)} liters
- Total days analyzed: ${dailyValues.length}
- Recent trend (last 7 days): ${dailyValues.slice(0, 7).join(', ')} liters

Provide a prediction in JSON format:
{
  "predictedUsage": number (in liters),
  "confidence": number (0-1),
  "recommendations": ["rec1", "rec2", "rec3"]
}`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      let aiResult;
      try {
        const jsonMatch = text.match(/\{[\s\S]*\}/);
        aiResult = jsonMatch ? JSON.parse(jsonMatch[0]) : null;
      } catch (parseError) {
        logger.warn('Failed to parse AI prediction, using statistical model');
        aiResult = null;
      }

      const multiplier = period === 'daily' ? 1 : period === 'weekly' ? 7 : 30;
      const predictedUsage = aiResult?.predictedUsage ?? avgDaily * multiplier;

      return {
        predictedUsage,
        period,
        confidence: aiResult?.confidence ?? 0.75,
        recommendations: aiResult?.recommendations ?? [
          'Monitor usage regularly',
          'Fix any detected leaks promptly',
          'Consider water-saving appliances',
        ],
      };
    } catch (error) {
      logger.error('Usage prediction error:', error);
      throw new Error('Failed to predict usage');
    }
  }

  /**
   * Generate water-saving recommendations
   */
  static async generateRecommendations(
    householdId: Types.ObjectId,
    totalOccupants: number,
    propertyType: string
  ): Promise<string[]> {
    try {
      const last30Days = new Date();
      last30Days.setDate(last30Days.getDate() - 30);

      const usageData = await WaterUsageLog.find({
        household: householdId,
        timestamp: { $gte: last30Days },
      }).lean();

      const totalUsage = usageData.reduce((sum, log) => sum + log.usage, 0);
      const avgDailyUsage = totalUsage / 30;
      const perCapitaUsage = avgDailyUsage / totalOccupants;

      const prompt = `Generate personalized water-saving recommendations:

Household Information:
- Property Type: ${propertyType}
- Occupants: ${totalOccupants}
- Average Daily Usage: ${avgDailyUsage.toFixed(2)} liters
- Per Capita Usage: ${perCapitaUsage.toFixed(2)} liters/person/day
- Total Usage (last 30 days): ${totalUsage.toFixed(2)} liters

Provide 5-7 actionable, specific recommendations to reduce water consumption.
Format as a JSON array of strings.`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      try {
        const jsonMatch = text.match(/\[[\s\S]*\]/);
        return jsonMatch ? JSON.parse(jsonMatch[0]) : this.getDefaultRecommendations();
      } catch (parseError) {
        return this.getDefaultRecommendations();
      }
    } catch (error) {
      logger.error('Recommendation generation error:', error);
      return this.getDefaultRecommendations();
    }
  }

  /**
   * Estimate water bill
   */
  static async estimateBill(
    householdId: Types.ObjectId,
    ratePerLiter: number = 0.002
  ): Promise<BillEstimate> {
    try {
      const startDate = new Date();
      startDate.setDate(1); // First day of current month
      const endDate = new Date();

      const monthlyUsage = await WaterUsageLog.aggregate([
        {
          $match: {
            household: householdId,
            timestamp: { $gte: startDate, $lte: endDate },
          },
        },
        {
          $group: {
            _id: null,
            totalUsage: { $sum: '$usage' },
          },
        },
      ]);

      const totalUsage = monthlyUsage[0]?.totalUsage || 0;
      const usageCharge = totalUsage * ratePerLiter;
      const baseCharge = 15.0; // Base monthly fee
      const taxes = (usageCharge + baseCharge) * 0.08; // 8% tax
      const estimatedAmount = baseCharge + usageCharge + taxes;

      return {
        estimatedAmount: parseFloat(estimatedAmount.toFixed(2)),
        currency: 'USD',
        period: {
          start: startDate,
          end: endDate,
        },
        breakdown: {
          baseCharge,
          usageCharge: parseFloat(usageCharge.toFixed(2)),
          taxes: parseFloat(taxes.toFixed(2)),
        },
      };
    } catch (error) {
      logger.error('Bill estimation error:', error);
      throw new Error('Failed to estimate bill');
    }
  }

  private static getDefaultRecommendations(): string[] {
    return [
      'Fix leaky faucets and pipes immediately',
      'Install low-flow showerheads and faucet aerators',
      'Run dishwasher and washing machine only with full loads',
      'Take shorter showers (5-7 minutes)',
      'Turn off water while brushing teeth or soaping',
      'Water plants during early morning or evening',
      'Consider installing a dual-flush toilet',
    ];
  }
}
