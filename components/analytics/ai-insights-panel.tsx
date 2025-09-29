"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Brain, TrendingUp, TrendingDown, Target, BarChart3, Lightbulb, AlertTriangle } from "lucide-react"

interface TrendAnalysis {
  direction: "upward" | "downward" | "stable" | "volatile"
  strength: number
  description: string
  keyDrivers: string[]
}

interface Prediction {
  metric: string
  prediction: string
  confidence: number
  timeframe: string
  reasoning: string
}

interface Anomaly {
  metric: string
  description: string
  severity: "high" | "medium" | "low"
  impact: string
}

interface Correlation {
  metrics: string[]
  correlation: number
  description: string
  significance: "high" | "medium" | "low"
}

interface AnalyticsInsights {
  trendAnalysis: TrendAnalysis
  predictions: Prediction[]
  anomalies: Anomaly[]
  correlations: Correlation[]
  recommendations: string[]
  insights: string[]
}

interface AIInsightsPanelProps {
  analyticsData: {
    highRisk: number
    mediumRisk: number
    lowRisk: number
    riskTrend: number
    newEntities: number
    newAddresses: number
    transactionVolume: number
    volumeChange: number
    suspiciousPatterns: number
    falsePositiveRate: number
    investigationSuccessRate: number
    historicalData: any[]
  }
}

export function AIInsightsPanel({ analyticsData }: AIInsightsPanelProps) {
  const [insights, setInsights] = useState<AnalyticsInsights | null>(null)
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<"trends" | "predictions" | "anomalies" | "correlations">("trends")

  const generateInsights = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/ai-analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ analyticsData }),
      })
      const data = await response.json()
      setInsights(data.insights)
    } catch (error) {
      console.error("AI analytics insights error:", error)
    } finally {
      setLoading(false)
    }
  }

  const getTrendIcon = (direction: string) => {
    switch (direction) {
      case "upward":
        return <TrendingUp className="h-4 w-4 text-green-500" />
      case "downward":
        return <TrendingDown className="h-4 w-4 text-red-500" />
      case "volatile":
        return <BarChart3 className="h-4 w-4 text-orange-500" />
      default:
        return <Target className="h-4 w-4 text-blue-500" />
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "high":
        return "destructive"
      case "medium":
        return "default"
      default:
        return "secondary"
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-purple-500" />
            AI Analytics Insights
          </CardTitle>
          <Button onClick={generateInsights} disabled={loading} className="flex items-center gap-2">
            <Lightbulb className="h-4 w-4" />
            {loading ? "Analyzing..." : "Generate Insights"}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <div className="w-4 h-4 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
            Generating AI-powered analytics insights...
          </div>
        ) : insights ? (
          <div className="space-y-6">
            {/* Key Insights */}
            <div>
              <h4 className="font-medium mb-3">Key Insights</h4>
              <div className="space-y-2">
                {insights.insights.map((insight, index) => (
                  <div key={index} className="flex items-start gap-2 text-sm">
                    <Lightbulb className="h-4 w-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                    <span>{insight}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="flex space-x-1 border-b">
              {[
                { key: "trends", label: "Trend Analysis", icon: TrendingUp },
                { key: "predictions", label: "Predictions", icon: Target },
                { key: "anomalies", label: "Anomalies", icon: AlertTriangle },
                { key: "correlations", label: "Correlations", icon: BarChart3 },
              ].map((tab) => (
                <Button
                  key={tab.key}
                  variant={activeTab === tab.key ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setActiveTab(tab.key as any)}
                  className="flex items-center gap-2"
                >
                  {tab.icon && <tab.icon className="h-4 w-4" />}
                  {tab.label}
                </Button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="space-y-4">
              {activeTab === "trends" && (
                <div className="space-y-4">
                  <div className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h5 className="font-medium flex items-center gap-2">
                        {getTrendIcon(insights.trendAnalysis.direction)}
                        Overall Trend: {insights.trendAnalysis.direction}
                      </h5>
                      <Badge variant="outline">Strength: {Math.round(insights.trendAnalysis.strength * 100)}%</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3">{insights.trendAnalysis.description}</p>
                    <div>
                      <h6 className="text-sm font-medium mb-2">Key Drivers:</h6>
                      <div className="space-y-1">
                        {insights.trendAnalysis.keyDrivers.map((driver, index) => (
                          <div key={index} className="flex items-center gap-2 text-sm">
                            <div className="w-2 h-2 bg-blue-500 rounded-full" />
                            <span>{driver}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "predictions" && (
                <div className="space-y-3">
                  {insights.predictions.map((prediction, index) => (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h5 className="font-medium">{prediction.metric}</h5>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">
                            {prediction.timeframe}
                          </Badge>
                          <Badge variant={prediction.confidence > 0.7 ? "default" : "secondary"} className="text-xs">
                            {Math.round(prediction.confidence * 100)}% confidence
                          </Badge>
                        </div>
                      </div>
                      <p className="text-sm font-medium text-blue-600 mb-2">{prediction.prediction}</p>
                      <p className="text-sm text-muted-foreground">{prediction.reasoning}</p>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "anomalies" && (
                <div className="space-y-3">
                  {insights.anomalies.map((anomaly, index) => (
                    <Alert key={index} className={`border-${getSeverityColor(anomaly.severity)}`}>
                      <AlertTriangle className="h-4 w-4" />
                      <AlertDescription>
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium">{anomaly.metric}</span>
                          <Badge variant={getSeverityColor(anomaly.severity)}>{anomaly.severity}</Badge>
                        </div>
                        <p className="text-sm mb-1">{anomaly.description}</p>
                        <p className="text-xs text-muted-foreground">Impact: {anomaly.impact}</p>
                      </AlertDescription>
                    </Alert>
                  ))}
                </div>
              )}

              {activeTab === "correlations" && (
                <div className="space-y-3">
                  {insights.correlations.map((correlation, index) => (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h5 className="font-medium">{correlation.metrics.join(" ↔ ")}</h5>
                        <div className="flex items-center gap-2">
                          <Badge
                            variant={Math.abs(correlation.correlation) > 0.7 ? "default" : "secondary"}
                            className="text-xs"
                          >
                            {correlation.correlation > 0 ? "+" : ""}
                            {correlation.correlation.toFixed(2)}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {correlation.significance} significance
                          </Badge>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">{correlation.description}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recommendations */}
            <div>
              <h4 className="font-medium mb-3">AI Recommendations</h4>
              <div className="space-y-2">
                {insights.recommendations.map((recommendation, index) => (
                  <div key={index} className="flex items-start gap-2 text-sm">
                    <div className="w-2 h-2 bg-purple-500 rounded-full mt-2 flex-shrink-0" />
                    <span>{recommendation}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Click "Generate Insights" to analyze your data with AI</p>
        )}
      </CardContent>
    </Card>
  )
}
