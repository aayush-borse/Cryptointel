import { generateObject } from "ai"
import { z } from "zod"

const networkAnalysisSchema = z.object({
  suspiciousPatterns: z.array(
    z.object({
      pattern: z.string(),
      description: z.string(),
      riskLevel: z.enum(["high", "medium", "low"]),
      addresses: z.array(z.string()),
      confidence: z.number().min(0).max(1),
    }),
  ),
  clusterAnalysis: z.array(
    z.object({
      clusterId: z.string(),
      size: z.number(),
      riskScore: z.number(),
      description: z.string(),
      keyAddresses: z.array(z.string()),
    }),
  ),
  anomalies: z.array(
    z.object({
      type: z.string(),
      description: z.string(),
      severity: z.enum(["critical", "high", "medium", "low"]),
      affectedNodes: z.array(z.string()),
    }),
  ),
  recommendations: z.array(z.string()),
  insights: z.array(z.string()),
})

export async function POST(req: Request) {
  const { networkData } = await req.json()

  const { object } = await generateObject({
    model: "openai/gpt-5",
    schema: networkAnalysisSchema,
    prompt: `Analyze this cryptocurrency transaction network data and identify patterns:

    Network Structure:
    - Total nodes: ${networkData.totalNodes}
    - Total edges: ${networkData.totalEdges}
    - Average degree: ${networkData.avgDegree}
    - Clustering coefficient: ${networkData.clusteringCoeff}
    
    Transaction Patterns:
    - High-value transactions: ${networkData.highValueTxs}
    - Rapid transactions: ${networkData.rapidTxs}
    - Cross-border flows: ${networkData.crossBorderFlows}
    
    Risk Indicators:
    - Mixer usage: ${networkData.mixerUsage}
    - Sanctioned addresses: ${networkData.sanctionedAddresses}
    - Suspicious entities: ${networkData.suspiciousEntities}

    Provide:
    1. Suspicious transaction patterns with risk levels
    2. Cluster analysis identifying related address groups
    3. Network anomalies that require attention
    4. Actionable recommendations for investigation
    5. Key insights about the network structure and behavior

    Focus on cryptocurrency-specific patterns like:
    - Layering and structuring techniques
    - Mixing and tumbling services
    - Exchange clustering
    - Cross-chain bridges
    - Peel chains and fan-out patterns`,
  })

  return Response.json({ analysis: object })
}
