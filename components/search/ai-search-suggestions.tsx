"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Lightbulb, TrendingUp, AlertTriangle } from "lucide-react"

interface SearchAnalysis {
  queryType: string
  extractedEntities: string[]
  searchSuggestions: string[]
  riskKeywords: string[]
  confidence: number
}

interface AISearchSuggestionsProps {
  query: string
  onSuggestionClick: (suggestion: string) => void
}

export function AISearchSuggestions({ query, onSuggestionClick }: AISearchSuggestionsProps) {
  const [analysis, setAnalysis] = useState<SearchAnalysis | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (query.length > 3) {
      analyzeQuery()
    } else {
      setAnalysis(null)
    }
  }, [query])

  const analyzeQuery = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/ai-search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      })
      const data = await response.json()
      setAnalysis(data.analysis)
    } catch (error) {
      console.error("AI search analysis error:", error)
    } finally {
      setLoading(false)
    }
  }

  if (!analysis && !loading) return null

  return (
    <Card className="mt-4">
      <CardHeader className="pb-3">
        <CardTitle className="text-sm flex items-center gap-2">
          <Lightbulb className="h-4 w-4 text-yellow-500" />
          AI Search Insights
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {loading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            Analyzing query...
          </div>
        ) : (
          analysis && (
            <>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs">
                  {analysis.queryType}
                </Badge>
                <Badge variant={analysis.confidence > 0.8 ? "default" : "secondary"} className="text-xs">
                  {Math.round(analysis.confidence * 100)}% confidence
                </Badge>
              </div>

              {analysis.extractedEntities.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium mb-2 flex items-center gap-1">
                    <TrendingUp className="h-3 w-3" />
                    Detected Entities
                  </h4>
                  <div className="flex flex-wrap gap-1">
                    {analysis.extractedEntities.map((entity, index) => (
                      <Badge key={index} variant="secondary" className="text-xs font-mono">
                        {entity}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {analysis.riskKeywords.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium mb-2 flex items-center gap-1">
                    <AlertTriangle className="h-3 w-3 text-orange-500" />
                    Risk Indicators
                  </h4>
                  <div className="flex flex-wrap gap-1">
                    {analysis.riskKeywords.map((keyword, index) => (
                      <Badge key={index} variant="destructive" className="text-xs">
                        {keyword}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {analysis.searchSuggestions.length > 0 && (
                <div>
                  <h4 className="text-sm font-medium mb-2">Suggested Searches</h4>
                  <div className="space-y-1">
                    {analysis.searchSuggestions.slice(0, 3).map((suggestion, index) => (
                      <Button
                        key={index}
                        variant="ghost"
                        size="sm"
                        className="h-auto p-2 text-xs text-left justify-start w-full"
                        onClick={() => onSuggestionClick(suggestion)}
                      >
                        {suggestion}
                      </Button>
                    ))}
                  </div>
                </div>
              )}
            </>
          )
        )}
      </CardContent>
    </Card>
  )
}
