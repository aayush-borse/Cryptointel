"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Play, Pause, RotateCcw } from "lucide-react"

export function NetworkControls() {
  const [isPlaying, setIsPlaying] = useState(false)
  const [showLabels, setShowLabels] = useState(true)
  const [nodeSize, setNodeSize] = useState([10])
  const [edgeThickness, setEdgeThickness] = useState([2])
  const [layout, setLayout] = useState("force")

  return (
    <Card>
      <CardHeader>
        <CardTitle>Controls</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Label>Layout Algorithm</Label>
          <Select value={layout} onValueChange={setLayout}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="force">Force-directed</SelectItem>
              <SelectItem value="circular">Circular</SelectItem>
              <SelectItem value="hierarchical">Hierarchical</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Node Size: {nodeSize[0]}</Label>
          <Slider value={nodeSize} onValueChange={setNodeSize} max={20} min={5} step={1} />
        </div>

        <div className="space-y-2">
          <Label>Edge Thickness: {edgeThickness[0]}</Label>
          <Slider value={edgeThickness} onValueChange={setEdgeThickness} max={5} min={1} step={0.5} />
        </div>

        <div className="flex items-center space-x-2">
          <Switch id="show-labels" checked={showLabels} onCheckedChange={setShowLabels} />
          <Label htmlFor="show-labels">Show Labels</Label>
        </div>

        <div className="space-y-2">
          <Label>Animation</Label>
          <div className="flex space-x-2">
            <Button variant="outline" size="sm" onClick={() => setIsPlaying(!isPlaying)}>
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            </Button>
            <Button variant="outline" size="sm">
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Filters</Label>
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Switch id="high-risk" defaultChecked />
              <Label htmlFor="high-risk" className="text-sm">
                High Risk
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Switch id="medium-risk" defaultChecked />
              <Label htmlFor="medium-risk" className="text-sm">
                Medium Risk
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <Switch id="low-risk" defaultChecked />
              <Label htmlFor="low-risk" className="text-sm">
                Low Risk
              </Label>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
