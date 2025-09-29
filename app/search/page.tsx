"use client"

import { useState } from "react"
import { MainLayout } from "@/components/layout/main-layout"
import { AISearchSuggestions } from "@/components/search/ai-search-suggestions"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Search, Filter, Sparkles } from "lucide-react"
import { LoadingSpinner } from "@/components/ui/loading-spinner"

interface SearchResult {
  id: string
  type: "entity" | "address"
  name: string
  address?: string
  risk_score: number
  risk_level: "high" | "medium" | "low"
  last_activity: string
}

export default function SearchPage() {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [showAISuggestions, setShowAISuggestions] = useState(true)

  const handleSearch = async () => {
    if (!query.trim()) return

    setLoading(true)
    try {
      // Mock search results for now
      const mockResults: SearchResult[] = [
        {
          id: "1",
          type: "entity",
          name: "Suspicious Exchange A",
          risk_score: 85,
          risk_level: "high",
          last_activity: "2024-01-15",
        },
        {
          id: "2",
          type: "address",
          name: "Address 1bc1...",
          address: "1bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh",
          risk_score: 45,
          risk_level: "medium",
          last_activity: "2024-01-14",
        },
      ]

      setTimeout(() => {
        setResults(mockResults)
        setLoading(false)
      }, 1000)
    } catch (error) {
      console.error("Search error:", error)
      setLoading(false)
    }
  }

  const handleSuggestionClick = (suggestion: string) => {
    setQuery(suggestion)
    handleSearch()
  }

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
          <h1 className="text-3xl font-bold tracking-tight">AI-Powered Search</h1>
          <p className="text-muted-foreground">
            Search for entities, addresses, and transactions with intelligent suggestions
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-blue-500" />
              Smart Search Database
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex space-x-2">
              <Input
                placeholder="Enter entity name, address, or transaction hash..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                className="flex-1"
              />
              <Button onClick={handleSearch} disabled={loading}>
                {loading ? <LoadingSpinner size="sm" /> : <Search className="h-4 w-4" />}
              </Button>
              <Button variant="outline">
                <Filter className="h-4 w-4" />
              </Button>
            </div>

            {showAISuggestions && <AISearchSuggestions query={query} onSuggestionClick={handleSuggestionClick} />}
          </CardContent>
        </Card>

        {results.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Search Results ({results.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {results.map((result) => (
                  <div key={result.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <h3 className="font-medium">{result.name}</h3>
                        <Badge variant="outline">{result.type}</Badge>
                        <Badge variant={getRiskColor(result.risk_level)}>{result.risk_level} risk</Badge>
                      </div>
                      {result.address && <p className="text-sm text-muted-foreground font-mono">{result.address}</p>}
                      <p className="text-sm text-muted-foreground">
                        Risk Score: {result.risk_score}/100 • Last Activity: {result.last_activity}
                      </p>
                    </div>
                    <Button variant="outline" size="sm">
                      View Details
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </MainLayout>
  )
}
