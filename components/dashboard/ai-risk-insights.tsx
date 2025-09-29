"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Brain, TrendingUp, TrendingDown, Minus, AlertTriangle, CheckCircle, RefreshCw } from "lucide-react"

interface RiskFactor {
  factor: string
  impact: "high" | "medium" | "low"
  description: string
}

interface RiskAnalysis {
  overallRiskTrend: "increasing" | "decreasing" | "stable"
  riskFactors: RiskFactor[]
  recommendations: string[]
  alertLevel: "critical" | "high" | "medium" | "low"
  confidence: number
  insights: string[]
}

interface AIRiskInsightsProps {
  riskData: {
    high_risk: number
    medium_risk: number
    low_risk: number
    recent_high_risk: number
    flagged_transactions: number
    suspicious_patterns: number
  }
}

export function AIRiskInsights({ riskData }: AIRiskInsightsProps) {
  const [analysis, setAnalysis] = useState<RiskAnalysis | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null)

  useEffect(() => {
    if (riskData) {
      analyzeRisk()
    }
  }, [riskData])

  const analyzeRisk = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await fetch("/api/ai-risk-analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ riskData }),
      })

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      const data = await response.json()

      if (data.error) {
        throw new Error(data.message || data.error)
      }

      setAnalysis(data.analysis)
      setLastUpdated(new Date())
    } catch (error) {
      console.error("AI risk analysis error:", error)
      setError(error instanceof Error ? error.message : "Failed to analyze risk data")
    } finally {
      setLoading(false)
    }
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case "increasing":
        return <TrendingUp className="h-4 w-4 text-red-500" />
      case "decreasing":
        return <TrendingDown className="h-4 w-4 text-green-500" />
      default:
        return <Minus className="h-4 w-4 text-yellow-500" />
    }
  }

  const getAlertColor = (level: string) => {
    switch (level) {
      case "critical":
        return "destructive"
      case "high":
        return "destructive"
      case "medium":
        return "default"
      default:
        return "secondary"
    }
  }

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case "high":
        return "destructive"
      case "medium":
        return "default"
      default:
        return "secondary"
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-blue-500" />
              AI Risk Analysis
            </CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={analyzeRisk}
              disabled={loading}
              className="flex items-center gap-2 bg-transparent"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </Button>
          </div>
          {lastUpdated && (
            <p className="text-sm text-muted-foreground">Last updated: {lastUpdated.toLocaleTimeString()}</p>
          )}
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
              Analyzing risk patterns...
            </div>
          ) : error ? (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <div className="flex items-center justify-between">
                  <span>Error: {error}</span>
                  <Button variant="outline" size="sm" onClick={analyzeRisk}>
                    Try Again
                  </Button>
                </div>
              </AlertDescription>
            </Alert>
          ) : analysis ? (
            <div className="space-y-6">
              {/* Overall Risk Status */}
              <Alert className={`border-${getAlertColor(analysis.alertLevel)}`}>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span>Risk Level: </span>
                    <Badge variant={getAlertColor(analysis.alertLevel)}>{analysis.alertLevel.toUpperCase()}</Badge>
                    <span>Trend: </span>
                    {getTrendIcon(analysis.overallRiskTrend)}
                    <span className="capitalize">{analysis.overallRiskTrend}</span>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {Math.round(analysis.confidence * 100)}% confidence
                  </Badge>
                </AlertDescription>
              </Alert>

              {/* Key Insights */}
              <div>
                <h4 className="font-medium mb-3">Key Insights</h4>
                <div className="space-y-2">
                  {analysis.insights.map((insight, index) => (
                    <div key={index} className="flex items-start gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                      <span>{insight}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Risk Factors */}
              <div>
                <h4 className="font-medium mb-3">Risk Factors</h4>
                <div className="space-y-3">
                  {analysis.riskFactors.map((factor, index) => (
                    <div key={index} className="border rounded-lg p-3">
                      <div className="flex items-center justify-between mb-2">
                        <h5 className="font-medium text-sm">{factor.factor}</h5>
                        <Badge variant={getImpactColor(factor.impact)} className="text-xs">
                          {factor.impact} impact
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{factor.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recommendations */}
              <div>
                <h4 className="font-medium mb-3">AI Recommendations</h4>
                <div className="space-y-2">
                  {analysis.recommendations.map((recommendation, index) => (
                    <div key={index} className="flex items-start gap-2 text-sm">
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                      <span>{recommendation}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">Click refresh to generate AI risk analysis</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
