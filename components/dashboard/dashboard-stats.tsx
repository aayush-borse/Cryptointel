"use client"

import { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Users, MapPin, Activity, TrendingUp, AlertTriangle, Shield } from "lucide-react"

interface DashboardStatsData {
  total_entities: number
  total_addresses: number
  total_transactions: number
  risk_distribution: {
    high: number
    medium: number
    low: number
  }
  recent_activity: {
    entities: number
    addresses: number
    transactions: number
  }
}

export function DashboardStats() {
  const [data, setData] = useState<DashboardStatsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const response = await fetch("/api/dashboard_stats", {
        credentials: "include",
      })

      if (!response.ok) {
        throw new Error("Failed to fetch dashboard stats")
      }

      const statsData = await response.json()
      setData(statsData)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load stats")
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(6)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <div className="h-4 bg-muted rounded w-20"></div>
              <div className="h-4 w-4 bg-muted rounded"></div>
            </CardHeader>
            <CardContent>
              <div className="h-8 bg-muted rounded w-16 mb-2"></div>
              <div className="h-3 bg-muted rounded w-24"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <Card className="border-destructive">
        <CardContent className="pt-6">
          <div className="flex items-center space-x-2 text-destructive">
            <AlertTriangle className="h-4 w-4" />
            <span>{error}</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!data) return null

  const safeData = {
    total_entities: data.total_entities || 0,
    total_addresses: data.total_addresses || 0,
    total_transactions: data.total_transactions || 0,
    risk_distribution: {
      high: data.risk_distribution?.high || 0,
      medium: data.risk_distribution?.medium || 0,
      low: data.risk_distribution?.low || 0,
    },
    recent_activity: {
      entities: data.recent_activity?.entities || 0,
      addresses: data.recent_activity?.addresses || 0,
      transactions: data.recent_activity?.transactions || 0,
    },
  }

  const stats = [
    {
      title: "Total Entities",
      value: safeData.total_entities.toLocaleString(),
      description: `+${safeData.recent_activity.entities} this month`,
      icon: Users,
      trend: safeData.recent_activity.entities > 0 ? "up" : "neutral",
    },
    {
      title: "Total Addresses",
      value: safeData.total_addresses.toLocaleString(),
      description: `+${safeData.recent_activity.addresses} this month`,
      icon: MapPin,
      trend: safeData.recent_activity.addresses > 0 ? "up" : "neutral",
    },
    {
      title: "Total Transactions",
      value: safeData.total_transactions.toLocaleString(),
      description: `+${safeData.recent_activity.transactions} this month`,
      icon: Activity,
      trend: safeData.recent_activity.transactions > 0 ? "up" : "neutral",
    },
    {
      title: "High Risk Entities",
      value: safeData.risk_distribution.high.toLocaleString(),
      description:
        safeData.total_entities > 0
          ? `${((safeData.risk_distribution.high / safeData.total_entities) * 100).toFixed(1)}% of total`
          : "0% of total",
      icon: AlertTriangle,
      trend: "neutral",
      variant: "destructive" as const,
    },
    {
      title: "Medium Risk",
      value: safeData.risk_distribution.medium.toLocaleString(),
      description:
        safeData.total_entities > 0
          ? `${((safeData.risk_distribution.medium / safeData.total_entities) * 100).toFixed(1)}% of total`
          : "0% of total",
      icon: Shield,
      trend: "neutral",
      variant: "secondary" as const,
    },
    {
      title: "Low Risk",
      value: safeData.risk_distribution.low.toLocaleString(),
      description:
        safeData.total_entities > 0
          ? `${((safeData.risk_distribution.low / safeData.total_entities) * 100).toFixed(1)}% of total`
          : "0% of total",
      icon: Shield,
      trend: "neutral",
      variant: "default" as const,
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {stats.map((stat, index) => (
        <Card key={index} className="transition-all duration-200 hover:shadow-md">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
            <stat.icon
              className={`h-4 w-4 ${
                stat.variant === "destructive"
                  ? "text-destructive"
                  : stat.variant === "secondary"
                    ? "text-muted-foreground"
                    : "text-primary"
              }`}
            />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
            <div className="flex items-center space-x-2 text-xs text-muted-foreground">
              <span>{stat.description}</span>
              {stat.trend === "up" && (
                <Badge variant="secondary" className="text-green-600 bg-green-100 dark:bg-green-900/20">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  Up
                </Badge>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
