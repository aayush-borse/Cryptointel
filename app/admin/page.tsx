"use client"

import { MainLayout } from "@/components/layout/main-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Play, Pause, Settings, Database, Activity } from "lucide-react"

export default function AdminPage() {
  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin Panel</h1>
          <p className="text-muted-foreground">System administration and configuration</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Activity className="h-5 w-5" />
                <span>Scraper Status</span>
              </CardTitle>
              <CardDescription>Monitor and control the data scraping service</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Status</p>
                  <p className="text-sm text-muted-foreground">Currently running</p>
                </div>
                <Badge variant="default" className="bg-green-100 text-green-800">
                  Active
                </Badge>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">Last Run</p>
                  <p className="text-sm text-muted-foreground">2 hours ago</p>
                </div>
                <div>
                  <p className="font-medium">Success Rate</p>
                  <p className="text-sm text-muted-foreground">98.5%</p>
                </div>
              </div>

              <div className="flex space-x-2">
                <Button size="sm">
                  <Play className="h-4 w-4 mr-2" />
                  Run Now
                </Button>
                <Button variant="outline" size="sm">
                  <Pause className="h-4 w-4 mr-2" />
                  Pause
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Database className="h-5 w-5" />
                <span>System Stats</span>
              </CardTitle>
              <CardDescription>System performance and resource usage</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="font-medium">Database Size</p>
                  <p className="text-sm text-muted-foreground">2.4 GB</p>
                </div>
                <div>
                  <p className="font-medium">Uptime</p>
                  <p className="text-sm text-muted-foreground">15.2 hours</p>
                </div>
                <div>
                  <p className="font-medium">Memory Usage</p>
                  <p className="text-sm text-muted-foreground">68%</p>
                </div>
                <div>
                  <p className="font-medium">CPU Usage</p>
                  <p className="text-sm text-muted-foreground">23%</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Settings className="h-5 w-5" />
              <span>Configuration</span>
            </CardTitle>
            <CardDescription>System settings and preferences</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="auto-scraping">Automatic Scraping</Label>
                <p className="text-sm text-muted-foreground">Enable automatic data collection every hour</p>
              </div>
              <Switch id="auto-scraping" defaultChecked />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="risk-alerts">Risk Alerts</Label>
                <p className="text-sm text-muted-foreground">Send notifications for high-risk entities</p>
              </div>
              <Switch id="risk-alerts" defaultChecked />
            </div>

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="data-retention">Data Retention</Label>
                <p className="text-sm text-muted-foreground">Automatically archive old data after 1 year</p>
              </div>
              <Switch id="data-retention" />
            </div>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  )
}
