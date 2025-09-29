import { type NextRequest, NextResponse } from "next/server"

export async function GET(request: NextRequest) {
  console.log("[v0] Network data API called")

  try {
    const { searchParams } = new URL(request.url)
    const limit = searchParams.get("limit") || "100"
    const riskLevel = searchParams.get("risk_level")
    const nodeType = searchParams.get("node_type")

    console.log("[v0] Network data params:", { limit, riskLevel, nodeType })

    // Try to fetch from backend first
    const backendUrl = process.env.BACKEND_URL || "http://localhost:8000"

    try {
      const response = await fetch(
        `${backendUrl}/api/network_data?limit=${limit}${riskLevel ? `&risk_level=${riskLevel}` : ""}${nodeType ? `&node_type=${nodeType}` : ""}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        },
      )

      if (response.ok) {
        const data = await response.json()
        console.log("[v0] Backend network data retrieved successfully")
        return NextResponse.json(data)
      }
    } catch (error) {
      console.log("[v0] Backend not available, using fallback network data:", error)
    }

    // Fallback mock data
    console.log("[v0] Backend not available, returning mock network data")

    const mockNetworkData = {
      nodes: [
        {
          id: "entity_1",
          label: "Crypto Exchange A",
          type: "entity",
          risk: "medium",
          value: 15000000,
          connections: 45,
          x: 200,
          y: 150,
        },
        {
          id: "entity_2",
          label: "DeFi Protocol B",
          type: "entity",
          risk: "low",
          value: 8500000,
          connections: 32,
          x: 350,
          y: 200,
        },
        {
          id: "address_1",
          label: "0x1234...abcd",
          type: "address",
          risk: "high",
          value: 2500000,
          connections: 12,
          x: 150,
          y: 300,
        },
        {
          id: "address_2",
          label: "0x5678...efgh",
          type: "address",
          risk: "medium",
          value: 1200000,
          connections: 8,
          x: 400,
          y: 100,
        },
        {
          id: "address_3",
          label: "0x9abc...ijkl",
          type: "address",
          risk: "low",
          value: 750000,
          connections: 15,
          x: 300,
          y: 350,
        },
        {
          id: "entity_3",
          label: "Mining Pool C",
          type: "entity",
          risk: "high",
          value: 25000000,
          connections: 67,
          x: 500,
          y: 250,
        },
      ],
      links: [
        {
          source: "entity_1",
          target: "address_1",
          value: 1500000,
          transaction_count: 23,
          risk_score: 0.7,
        },
        {
          source: "entity_1",
          target: "address_2",
          value: 850000,
          transaction_count: 15,
          risk_score: 0.4,
        },
        {
          source: "entity_2",
          target: "address_3",
          value: 2200000,
          transaction_count: 41,
          risk_score: 0.2,
        },
        {
          source: "address_1",
          target: "entity_3",
          value: 3100000,
          transaction_count: 67,
          risk_score: 0.8,
        },
        {
          source: "address_2",
          target: "address_3",
          value: 450000,
          transaction_count: 8,
          risk_score: 0.3,
        },
        {
          source: "entity_2",
          target: "entity_3",
          value: 5500000,
          transaction_count: 89,
          risk_score: 0.6,
        },
      ],
      stats: {
        total_nodes: 6,
        total_connections: 6,
        total_value: 58400000,
        risk_distribution: {
          high: 2,
          medium: 2,
          low: 2,
        },
        network_density: 0.33,
        clustering_coefficient: 0.45,
      },
    }

    return NextResponse.json(mockNetworkData)
  } catch (error) {
    console.error("[v0] Network data API error:", error)
    return NextResponse.json({ error: "Failed to fetch network data" }, { status: 500 })
  }
}
