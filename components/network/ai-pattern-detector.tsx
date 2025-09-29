"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Brain, Search, AlertTriangle, Users, TrendingUp } from "lucide-react"

interface SuspiciousPattern {
  pattern: string
  description: string
  riskLevel: "high" | "medium" | "low"
  addresses: string[]
  confidence: number
}

interface ClusterAnalysis {
  clusterId: string
  size: number
  riskScore: number
  description: string
  keyAddresses: string[]
}

interface NetworkAnomaly {
  type: string
  description: string
  severity: "critical" | "high" | "medium" | "low"
  affectedNodes: string[]
}

interface NetworkAnalysis {
  suspiciousPatterns: SuspiciousPattern[]
  clusterAnalysis: ClusterAnalysis[]
  anomalies: NetworkAnomaly[]
  recommendations: string[]
  insights: string[]
}

interface AIPatternDetectorProps {
  networkData: {
    totalNodes: number
    totalEdges: number
    avgDegree: number
    clusteringCoeff: number
    highValueTxs: number
    rapidTxs: number
    crossBorderFlows: number
    mixerUsage: number
    sanctionedAddresses: number
    suspiciousEntities: number
  }
}

export function AIPatternDetector({ networkData }: AIPatternDetectorProps) {
  const [analysis, setAnalysis] = useState<NetworkAnalysis | null>(null)
  const [loading, setLoading] = useState(false)
  const [activeTab, setActiveTab] = useState<"patterns" | "clusters" | "anomalies">("patterns")

  const analyzeNetwork = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/ai-network-analysis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ networkData }),
      })
      const data = await response.json()
      setAnalysis(data.analysis)
    } catch (error) {
      console.error("AI network analysis error:", error)
    } finally {
      setLoading(false)
    }
  }

  const getRiskColor = (level: string) => {
    switch (level) {
      case "high":
      case "critical":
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
            AI Pattern Detection
          </CardTitle>
          <Button onClick={analyzeNetwork} disabled={loading} className="flex items-center gap-2">
            <Search className="h-4 w-4" />
            {loading ? "Analyzing..." : "Analyze Network"}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <div className="w-4 h-4 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
            Analyzing network patterns with AI...
          </div>
        ) : analysis ? (
          <div className="space-y-6">
            {/* Key Insights */}
            <div>
              <h4 className="font-medium mb-3">Key Insights</h4>
              <div className="space-y-2">
                {analysis.insights.map((insight, index) => (
                  <div key={index} className="flex items-start gap-2 text-sm">
                    <TrendingUp className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                    <span>{insight}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="flex space-x-1 border-b">
              {[
                { key: "patterns", label: "Suspicious Patterns", count: analysis.suspiciousPatterns.length },
                { key: "clusters", label: "Clusters", count: analysis.clusterAnalysis.length },
                { key: "anomalies", label: "Anomalies", count: analysis.anomalies.length },
              ].map((tab) => (
                <Button
                  key={tab.key}
                  variant={activeTab === tab.key ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setActiveTab(tab.key as any)}
                  className="flex items-center gap-2"
                >
                  {tab.label}
                  <Badge variant="secondary" className="text-xs">
                    {tab.count}
                  </Badge>
                </Button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="space-y-4">
              {activeTab === "patterns" && (
                <div className="space-y-3">
                  {analysis.suspiciousPatterns.map((pattern, index) => (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h5 className="font-medium">{pattern.pattern}</h5>
                        <div className="flex items-center gap-2">
                          <Badge variant={getRiskColor(pattern.riskLevel)}>{pattern.riskLevel} risk</Badge>
                          <Badge variant="outline" className="text-xs">
                            {Math.round(pattern.confidence * 100)}% confidence
                          </Badge>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{pattern.description}</p>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">Affected addresses:</span>
                        <Badge variant="outline" className="text-xs">
                          {pattern.addresses.length} addresses
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "clusters" && (
                <div className="space-y-3">
                  {analysis.clusterAnalysis.map((cluster, index) => (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h5 className="font-medium flex items-center gap-2">
                          <Users className="h-4 w-4" />
                          Cluster {cluster.clusterId}
                        </h5>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">{cluster.size} nodes</Badge>
                          <Badge variant={cluster.riskScore > 70 ? "destructive" : "secondary"}>
                            Risk: {cluster.riskScore}/100
                          </Badge>
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{cluster.description}</p>
                      <div className="text-xs text-muted-foreground">
                        Key addresses: {cluster.keyAddresses.slice(0, 3).join(", ")}
                        {cluster.keyAddresses.length > 3 && ` +${cluster.keyAddresses.length - 3} more`}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === "anomalies" && (
                <div className="space-y-3">
                  {analysis.anomalies.map((anomaly, index) => (
                    <Alert key={index} className={`border-${getRiskColor(anomaly.severity)}`}>
                      <AlertTriangle className="h-4 w-4" />
                      <AlertDescription>
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-medium">{anomaly.type}</span>
                          <Badge variant={getRiskColor(anomaly.severity)}>{anomaly.severity}</Badge>
                        </div>
                        <p className="text-sm">{anomaly.description}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Affects {anomaly.affectedNodes.length} nodes
                        </p>
                      </AlertDescription>
                    </Alert>
                  ))}
                </div>
              )}
            </div>

            {/* Recommendations */}
            <div>
              <h4 className="font-medium mb-3">AI Recommendations</h4>
              <div className="space-y-2">
                {analysis.recommendations.map((recommendation, index) => (
                  <div key={index} className="flex items-start gap-2 text-sm">
                    <div className="w-2 h-2 bg-purple-500 rounded-full mt-2 flex-shrink-0" />
                    <span>{recommendation}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Click "Analyze Network" to detect suspicious patterns with AI</p>
        )}
      </CardContent>
    </Card>
  )
}
