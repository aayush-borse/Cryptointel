"use client"

import { MainLayout } from "@/components/layout/main-layout"
import { NetworkGraph } from "@/components/network/network-graph"
import { NetworkControls } from "@/components/network/network-controls"
import { NetworkStats } from "@/components/network/network-stats"
import { AIPatternDetector } from "@/components/network/ai-pattern-detector"

export default function NetworkPage() {
  // Mock network data - in real app this would come from API
  const mockNetworkData = {
    totalNodes: 1247,
    totalEdges: 3891,
    avgDegree: 6.2,
    clusteringCoeff: 0.34,
    highValueTxs: 89,
    rapidTxs: 156,
    crossBorderFlows: 23,
    mixerUsage: 12,
    sanctionedAddresses: 3,
    suspiciousEntities: 18,
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI Network Analysis</h1>
          <p className="text-muted-foreground">
            Visualize and analyze cryptocurrency transaction networks with AI-powered insights
          </p>
        </div>

        <NetworkStats />

        <div className="grid gap-6 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <NetworkControls />
          </div>
          <div className="lg:col-span-3">
            <NetworkGraph />
          </div>
        </div>

        <AIPatternDetector networkData={mockNetworkData} />
      </div>
    </MainLayout>
  )
}
