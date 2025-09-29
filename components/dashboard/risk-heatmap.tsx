"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface RiskHeatmapProps {
  data: {
    high_risk: number
    medium_risk: number
    low_risk: number
  }
}

export function RiskHeatmap({ data }: RiskHeatmapProps) {
  const total = data.high_risk + data.medium_risk + data.low_risk

  const riskLevels = [
    {
      level: "High Risk",
      count: data.high_risk,
      percentage: total > 0 ? (data.high_risk / total) * 100 : 0,
      color: "bg-red-500",
      textColor: "text-red-700",
      bgColor: "bg-red-50 dark:bg-red-950/20",
    },
    {
      level: "Medium Risk",
      count: data.medium_risk,
      percentage: total > 0 ? (data.medium_risk / total) * 100 : 0,
      color: "bg-yellow-500",
      textColor: "text-yellow-700",
      bgColor: "bg-yellow-50 dark:bg-yellow-950/20",
    },
    {
      level: "Low Risk",
      count: data.low_risk,
      percentage: total > 0 ? (data.low_risk / total) * 100 : 0,
      color: "bg-green-500",
      textColor: "text-green-700",
      bgColor: "bg-green-50 dark:bg-green-950/20",
    },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>Risk Distribution Heatmap</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {riskLevels.map((risk, index) => (
            <div key={index} className={`p-4 rounded-lg ${risk.bgColor}`}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full ${risk.color}`} />
                  <span className="font-medium">{risk.level}</span>
                </div>
                <Badge variant="outline" className={risk.textColor}>
                  {risk.percentage.toFixed(1)}%
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-2xl font-bold">{risk.count.toLocaleString()}</span>
                <div className="w-32 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div className={`h-2 rounded-full ${risk.color}`} style={{ width: `${risk.percentage}%` }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
