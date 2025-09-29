import { generateObject } from "ai"
import { z } from "zod"

const analyticsInsightsSchema = z.object({
  trendAnalysis: z.object({
    direction: z.enum(["upward", "downward", "stable", "volatile"]),
    strength: z.number().min(0).max(1),
    description: z.string(),
    keyDrivers: z.array(z.string()),
  }),
  predictions: z.array(
    z.object({
      metric: z.string(),
      prediction: z.string(),
      confidence: z.number().min(0).max(1),
      timeframe: z.string(),
      reasoning: z.string(),
    }),
  ),
  anomalies: z.array(
    z.object({
      metric: z.string(),
      description: z.string(),
      severity: z.enum(["high", "medium", "low"]),
      impact: z.string(),
    }),
  ),
  correlations: z.array(
    z.object({
      metrics: z.array(z.string()),
      correlation: z.number().min(-1).max(1),
      description: z.string(),
      significance: z.enum(["high", "medium", "low"]),
    }),
  ),
  recommendations: z.array(z.string()),
  insights: z.array(z.string()),
})

export async function POST(req: Request) {
  const { analyticsData } = await req.json()

  const { object } = await generateObject({
    model: "openai/gpt-5",
    schema: analyticsInsightsSchema,
    prompt: `Analyze this cryptocurrency intelligence analytics data and provide insights:

    Risk Metrics:
    - High risk entities: ${analyticsData.highRisk}
    - Medium risk entities: ${analyticsData.mediumRisk}
    - Low risk entities: ${analyticsData.lowRisk}
    - Risk trend: ${analyticsData.riskTrend}%
    
    Activity Metrics:
    - New entities this month: ${analyticsData.newEntities}
    - New addresses this month: ${analyticsData.newAddresses}
    - Transaction volume: ${analyticsData.transactionVolume}
    - Volume change: ${analyticsData.volumeChange}%
    
    Detection Metrics:
    - Suspicious patterns detected: ${analyticsData.suspiciousPatterns}
    - False positive rate: ${analyticsData.falsePositiveRate}%
    - Investigation success rate: ${analyticsData.investigationSuccessRate}%
    
    Historical Data:
    - 6-month trend data: ${JSON.stringify(analyticsData.historicalData)}

    Provide:
    1. Trend analysis with direction, strength, and key drivers
    2. Predictions for key metrics with confidence levels
    3. Anomaly detection in the data patterns
    4. Correlation analysis between different metrics
    5. Strategic recommendations for improving detection and analysis
    6. Key insights about the cryptocurrency intelligence landscape

    Focus on actionable intelligence for cryptocurrency compliance and risk management.`,
  })

  return Response.json({ insights: object })
}
