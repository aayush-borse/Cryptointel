"use client"

import { MainLayout } from "@/components/layout/main-layout"
import { AIInsightsPanel } from "@/components/analytics/ai-insights-panel"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts"

const riskData = [
  { name: "High Risk", value: 234, color: "#ef4444" },
  { name: "Medium Risk", value: 567, color: "#f59e0b" },
  { name: "Low Risk", value: 1234, color: "#10b981" },
]

const activityData = [
  { month: "Jan", entities: 45, addresses: 234, transactions: 1234 },
  { month: "Feb", entities: 52, addresses: 267, transactions: 1456 },
  { month: "Mar", entities: 48, addresses: 298, transactions: 1678 },
  { month: "Apr", entities: 61, addresses: 334, transactions: 1890 },
  { month: "May", entities: 55, addresses: 378, transactions: 2134 },
  { month: "Jun", entities: 67, addresses: 412, transactions: 2456 },
]

export default function AnalyticsPage() {
  // Mock analytics data for AI insights
  const mockAnalyticsData = {
    highRisk: 234,
    mediumRisk: 567,
    lowRisk: 1234,
    riskTrend: 12.5,
    newEntities: 67,
    newAddresses: 412,
    transactionVolume: 2456,
    volumeChange: 15.3,
    suspiciousPatterns: 23,
    falsePositiveRate: 8.2,
    investigationSuccessRate: 87.4,
    historicalData: activityData,
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI-Powered Analytics</h1>
          <p className="text-muted-foreground">
            Comprehensive analytics and insights powered by artificial intelligence
          </p>
        </div>

        <AIInsightsPanel analyticsData={mockAnalyticsData} />

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Risk Distribution</CardTitle>
              <CardDescription>Distribution of entities by risk level</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={riskData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {riskData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Monthly Activity</CardTitle>
              <CardDescription>New entities, addresses, and transactions over time</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={activityData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="entities" fill="#3b82f6" />
                  <Bar dataKey="addresses" fill="#10b981" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Transaction Volume Trend</CardTitle>
            <CardDescription>Monthly transaction volume processed</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={activityData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="transactions" stroke="#8884d8" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  )
}
