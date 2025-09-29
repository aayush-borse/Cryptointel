"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Network, GitBranch, Users, Activity } from "lucide-react"

export function NetworkStats() {
  const stats = [
    {
      title: "Total Nodes",
      value: "1,247",
      description: "Entities and addresses",
      icon: Network,
    },
    {
      title: "Connections",
      value: "3,891",
      description: "Transaction relationships",
      icon: GitBranch,
    },
    {
      title: "Clusters",
      value: "23",
      description: "Connected components",
      icon: Users,
    },
    {
      title: "Activity Score",
      value: "87%",
      description: "Network activity level",
      icon: Activity,
    },
  ]

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat, index) => (
        <Card key={index}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
            <stat.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stat.value}</div>
            <p className="text-xs text-muted-foreground">{stat.description}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
