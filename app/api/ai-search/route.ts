import { generateObject } from "ai"
import { z } from "zod"

const searchAnalysisSchema = z.object({
  queryType: z.enum(["address", "entity", "transaction", "pattern", "general"]),
  extractedEntities: z.array(z.string()).describe("Extracted addresses, entity names, or transaction hashes"),
  searchSuggestions: z.array(z.string()).describe("Alternative search suggestions"),
  riskKeywords: z.array(z.string()).describe("Risk-related keywords found in query"),
  confidence: z.number().min(0).max(1).describe("Confidence in query interpretation"),
})

export async function POST(req: Request) {
  const { query } = await req.json()

  const { object } = await generateObject({
    model: "openai/gpt-5",
    schema: searchAnalysisSchema,
    prompt: `Analyze this cryptocurrency search query and extract relevant information:
    
    Query: "${query}"
    
    Determine:
    1. What type of search this is (address, entity, transaction, pattern analysis, or general)
    2. Extract any cryptocurrency addresses, entity names, or transaction hashes
    3. Suggest alternative search terms that might be relevant
    4. Identify any risk-related keywords
    5. Rate your confidence in interpreting this query
    
    For cryptocurrency addresses, look for patterns like:
    - Bitcoin: starts with 1, 3, or bc1
    - Ethereum: starts with 0x followed by 40 hex characters
    - Other common formats
    
    For entities, look for exchange names, mixer services, etc.`,
  })

  return Response.json({ analysis: object })
}
