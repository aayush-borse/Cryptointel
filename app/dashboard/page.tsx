"use client"

import { MainLayout } from "@/components/layout/main-layout"
import { DashboardStats } from "@/components/dashboard/dashboard-stats"
import { AIRiskInsights } from "@/components/dashboard/ai-risk-insights"
import { RiskHeatmap } from "@/components/dashboard/risk-heatmap"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function DashboardPage() {
  // Mock risk data - in real app this would come from API
  const mockRiskData = {
    high_risk: 45,
    medium_risk: 128,
    low_risk: 892,
    recent_high_risk: 12,
    flagged_transactions: 234,
    suspicious_patterns: 8,
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Smart Dashboard</h1>
          <p className="text-muted-foreground">AI-powered cryptocurrency intelligence and analytics overview</p>
        </div>

        <DashboardStats />

        <div className="grid gap-6 md:grid-cols-2">
          <AIRiskInsights riskData={mockRiskData} />
          <RiskHeatmap data={mockRiskData} />
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest entities and transactions processed</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Enhanced activity feed with AI insights coming soon</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Predictive Analytics</CardTitle>
              <CardDescription>AI-powered risk predictions and trends</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Machine learning models for risk forecasting coming soon</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </MainLayout>
  )
}
