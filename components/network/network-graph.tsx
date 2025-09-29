"use client"

import { useEffect, useRef, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ZoomIn, ZoomOut, RotateCcw } from "lucide-react"

interface NetworkNode {
  id: string
  label: string
  type: "entity" | "address"
  risk: "high" | "medium" | "low"
  x?: number
  y?: number
}

interface NetworkEdge {
  source: string
  target: string
  value: number
}

export function NetworkGraph() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [nodes, setNodes] = useState<NetworkNode[]>([])
  const [edges, setEdges] = useState<NetworkEdge[]>([])
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })

  useEffect(() => {
    // Generate sample network data
    const sampleNodes: NetworkNode[] = [
      { id: "1", label: "Entity A", type: "entity", risk: "high" },
      { id: "2", label: "Entity B", type: "entity", risk: "medium" },
      { id: "3", label: "Address 1", type: "address", risk: "low" },
      { id: "4", label: "Address 2", type: "address", risk: "high" },
      { id: "5", label: "Address 3", type: "address", risk: "medium" },
    ]

    const sampleEdges: NetworkEdge[] = [
      { source: "1", target: "3", value: 1000 },
      { source: "1", target: "4", value: 2500 },
      { source: "2", target: "3", value: 500 },
      { source: "2", target: "5", value: 1500 },
      { source: "3", target: "4", value: 750 },
    ]

    // Position nodes in a circle
    sampleNodes.forEach((node, index) => {
      const angle = (index / sampleNodes.length) * 2 * Math.PI
      node.x = 200 + Math.cos(angle) * 100
      node.y = 200 + Math.sin(angle) * 100
    })

    setNodes(sampleNodes)
    setEdges(sampleEdges)
  }, [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    // Apply zoom and pan
    ctx.save()
    ctx.scale(zoom, zoom)
    ctx.translate(pan.x, pan.y)

    // Draw edges
    edges.forEach((edge) => {
      const sourceNode = nodes.find((n) => n.id === edge.source)
      const targetNode = nodes.find((n) => n.id === edge.target)

      if (
        sourceNode &&
        targetNode &&
        sourceNode.x !== undefined &&
        sourceNode.y !== undefined &&
        targetNode.x !== undefined &&
        targetNode.y !== undefined
      ) {
        ctx.beginPath()
        ctx.moveTo(sourceNode.x, sourceNode.y)
        ctx.lineTo(targetNode.x, targetNode.y)
        ctx.strokeStyle = "#64748b"
        ctx.lineWidth = Math.max(1, edge.value / 1000)
        ctx.stroke()
      }
    })

    // Draw nodes
    nodes.forEach((node) => {
      if (node.x === undefined || node.y === undefined) return

      ctx.beginPath()
      ctx.arc(node.x, node.y, node.type === "entity" ? 15 : 10, 0, 2 * Math.PI)

      // Color based on risk level
      const colors = {
        high: "#ef4444",
        medium: "#f59e0b",
        low: "#10b981",
      }
      ctx.fillStyle = colors[node.risk]
      ctx.fill()

      ctx.strokeStyle = "#ffffff"
      ctx.lineWidth = 2
      ctx.stroke()

      // Draw label
      ctx.fillStyle = "#1f2937"
      ctx.font = "12px sans-serif"
      ctx.textAlign = "center"
      ctx.fillText(node.label, node.x, node.y + 25)
    })

    ctx.restore()
  }, [nodes, edges, zoom, pan])

  const handleZoomIn = () => setZoom((prev) => Math.min(prev * 1.2, 3))
  const handleZoomOut = () => setZoom((prev) => Math.max(prev / 1.2, 0.3))
  const handleReset = () => {
    setZoom(1)
    setPan({ x: 0, y: 0 })
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Network Visualization</CardTitle>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" onClick={handleZoomIn}>
              <ZoomIn className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={handleZoomOut}>
              <ZoomOut className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={handleReset}>
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="relative">
          <canvas ref={canvasRef} width={800} height={600} className="border rounded-lg bg-gray-50 dark:bg-gray-900" />
          <div className="absolute bottom-4 left-4 bg-background/80 backdrop-blur-sm rounded-lg p-3 text-sm">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <span>High Risk</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                <span>Medium Risk</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <span>Low Risk</span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
