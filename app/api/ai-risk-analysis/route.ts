import { generateObject } from "ai"
import { z } from "zod"

const riskAnalysisSchema = z.object({
  overallRiskTrend: z.enum(["increasing", "decreasing", "stable"]),
  riskFactors: z.array(
    z.object({
      factor: z.string(),
      impact: z.enum(["high", "medium", "low"]),
      description: z.string(),
    }),
  ),
  recommendations: z.array(z.string()),
  alertLevel: z.enum(["critical", "high", "medium", "low"]),
  confidence: z.number().min(0).max(1),
  insights: z.array(z.string()).describe("Key insights about the risk landscape"),
})

export async function POST(req: Request) {
  try {
    const { riskData } = await req.json()

    const { object } = await generateObject({
      model: "openai/gpt-4o-mini",
      schema: riskAnalysisSchema,
      prompt: `Analyze this cryptocurrency risk data and provide intelligent insights:

    Risk Distribution:
    - High Risk: ${riskData.high_risk} entities
    - Medium Risk: ${riskData.medium_risk} entities  
    - Low Risk: ${riskData.low_risk} entities
    
    Recent Activity:
    - New high-risk entities: ${riskData.recent_high_risk}
    - Flagged transactions: ${riskData.flagged_transactions}
    - Suspicious patterns: ${riskData.suspicious_patterns}

    Provide:
    1. Overall risk trend analysis
    2. Key risk factors and their impact levels
    3. Actionable recommendations for risk mitigation
    4. Current alert level for the organization
    5. Confidence in your analysis
    6. Key insights about the current risk landscape

    Focus on cryptocurrency-specific risks like mixing services, sanctioned entities, 
    high-risk jurisdictions, and suspicious transaction patterns.`,
    })

    return Response.json({ analysis: object })
  } catch (error) {
    console.error("AI risk analysis error:", error)
    return Response.json(
      {
        error: "Failed to analyze risk data",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
