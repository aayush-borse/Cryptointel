"use client"

import { useState } from "react"
import { MainLayout } from "@/components/layout/main-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Download, FileText, Database, Network, BarChart3 } from "lucide-react"

const exportFormats = [
  { id: "csv", name: "CSV", description: "Comma-separated values" },
  { id: "json", name: "JSON", description: "JavaScript Object Notation" },
  { id: "xlsx", name: "Excel", description: "Microsoft Excel format" },
  { id: "pdf", name: "PDF", description: "Portable Document Format" },
]

const dataTypes = [
  { id: "entities", name: "Entities", icon: Database, description: "Entity profiles and risk scores" },
  { id: "addresses", name: "Addresses", icon: Network, description: "Cryptocurrency addresses and metadata" },
  { id: "transactions", name: "Transactions", icon: BarChart3, description: "Transaction history and analysis" },
  { id: "reports", name: "Reports", icon: FileText, description: "Generated investigation reports" },
]

export default function ExportPage() {
  const [selectedFormat, setSelectedFormat] = useState("")
  const [selectedTypes, setSelectedTypes] = useState<string[]>([])
  const [dateRange, setDateRange] = useState("")
  const [isExporting, setIsExporting] = useState(false)

  const handleTypeToggle = (typeId: string) => {
    setSelectedTypes((prev) => (prev.includes(typeId) ? prev.filter((id) => id !== typeId) : [...prev, typeId]))
  }

  const handleExport = async () => {
    if (!selectedFormat || selectedTypes.length === 0) return

    setIsExporting(true)

    // Simulate export process
    await new Promise((resolve) => setTimeout(resolve, 2000))

    // In a real app, this would trigger the actual export
    console.log("[v0] Export initiated:", { format: selectedFormat, types: selectedTypes, dateRange })

    setIsExporting(false)
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Export Data</h1>
          <p className="text-muted-foreground">Export your investigation data in various formats</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Export Format</CardTitle>
              <CardDescription>Choose the format for your exported data</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Select value={selectedFormat} onValueChange={setSelectedFormat}>
                <SelectTrigger>
                  <SelectValue placeholder="Select export format" />
                </SelectTrigger>
                <SelectContent>
                  {exportFormats.map((format) => (
                    <SelectItem key={format.id} value={format.id}>
                      <div>
                        <div className="font-medium">{format.name}</div>
                        <div className="text-sm text-muted-foreground">{format.description}</div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Date Range</CardTitle>
              <CardDescription>Filter data by date range</CardDescription>
            </CardHeader>
            <CardContent>
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger>
                  <SelectValue placeholder="Select date range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7d">Last 7 days</SelectItem>
                  <SelectItem value="30d">Last 30 days</SelectItem>
                  <SelectItem value="90d">Last 90 days</SelectItem>
                  <SelectItem value="1y">Last year</SelectItem>
                  <SelectItem value="all">All time</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Data Types</CardTitle>
            <CardDescription>Select the types of data to include in your export</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              {dataTypes.map((type) => (
                <div key={type.id} className="flex items-start space-x-3 p-4 border rounded-lg">
                  <Checkbox
                    id={type.id}
                    checked={selectedTypes.includes(type.id)}
                    onCheckedChange={() => handleTypeToggle(type.id)}
                  />
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center space-x-2">
                      <type.icon className="h-4 w-4 text-muted-foreground" />
                      <Label htmlFor={type.id} className="font-medium cursor-pointer">
                        {type.name}
                      </Label>
                    </div>
                    <p className="text-sm text-muted-foreground">{type.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Export Summary</CardTitle>
            <CardDescription>Review your export settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Format:</span>
                <span>
                  {selectedFormat ? exportFormats.find((f) => f.id === selectedFormat)?.name : "Not selected"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Data types:</span>
                <span>{selectedTypes.length > 0 ? `${selectedTypes.length} selected` : "None selected"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Date range:</span>
                <span>{dateRange || "Not selected"}</span>
              </div>
            </div>

            <Separator />

            <Button
              onClick={handleExport}
              disabled={!selectedFormat || selectedTypes.length === 0 || isExporting}
              className="w-full"
            >
              <Download className="h-4 w-4 mr-2" />
              {isExporting ? "Exporting..." : "Export Data"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  )
}
