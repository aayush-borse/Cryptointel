"use client"

import { MainLayout } from "@/components/layout/main-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export default function EntitiesPage() {
  const entities = [
    {
      id: "1",
      name: "Suspicious Exchange A",
      type: "Exchange",
      risk_level: "high",
      risk_score: 85,
      addresses: 23,
      transactions: 1547,
      last_activity: "2024-01-15",
    },
    {
      id: "2",
      name: "Mixer Service B",
      type: "Mixer",
      risk_level: "high",
      risk_score: 92,
      addresses: 156,
      transactions: 8934,
      last_activity: "2024-01-14",
    },
    {
      id: "3",
      name: "Legitimate Exchange C",
      type: "Exchange",
      risk_level: "low",
      risk_score: 15,
      addresses: 1203,
      transactions: 45678,
      last_activity: "2024-01-15",
    },
  ]

  const getRiskColor = (level: string) => {
    switch (level) {
      case "high":
        return "destructive"
      case "medium":
        return "secondary"
      case "low":
        return "default"
      default:
        return "default"
    }
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Entities</h1>
          <p className="text-muted-foreground">Manage and analyze cryptocurrency entities</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Entity Database</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Risk Level</TableHead>
                  <TableHead>Risk Score</TableHead>
                  <TableHead>Addresses</TableHead>
                  <TableHead>Transactions</TableHead>
                  <TableHead>Last Activity</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {entities.map((entity) => (
                  <TableRow key={entity.id}>
                    <TableCell className="font-medium">{entity.name}</TableCell>
                    <TableCell>{entity.type}</TableCell>
                    <TableCell>
                      <Badge variant={getRiskColor(entity.risk_level)}>{entity.risk_level}</Badge>
                    </TableCell>
                    <TableCell>{entity.risk_score}/100</TableCell>
                    <TableCell>{entity.addresses.toLocaleString()}</TableCell>
                    <TableCell>{entity.transactions.toLocaleString()}</TableCell>
                    <TableCell>{entity.last_activity}</TableCell>
                    <TableCell>
                      <Button variant="outline" size="sm">
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  )
}
