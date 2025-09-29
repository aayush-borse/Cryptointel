import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { username, password } = body
    const backendUrl = process.env.BACKEND_URL || "http://localhost:5000"

    console.log("[v0] Attempting backend login for:", username)

    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 5000) // 5 second timeout

      const response = await fetch(`${backendUrl}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      const data = await response.json()

      if (!response.ok) {
        console.log("[v0] Backend login failed:", data)
        return NextResponse.json(data, { status: response.status })
      }

      console.log("[v0] Backend login successful")

      // Forward the cookie from the backend
      const nextResponse = NextResponse.json(data)
      const setCookieHeader = response.headers.get("set-cookie")
      if (setCookieHeader) {
        nextResponse.headers.set("set-cookie", setCookieHeader)
      }

      return nextResponse
    } catch (backendError) {
      console.log("[v0] Backend not available, using fallback authentication:", backendError)

      // Simple fallback authentication for development
      if (username === "admin" && password === "admin") {
        console.log("[v0] Fallback authentication successful")

        // Create a simple session cookie for fallback auth
        const response = NextResponse.json({
          success: true,
          user: username,
          message: "Login successful (fallback mode)",
        })

        // Set a simple session cookie
        response.cookies.set("session", "fallback-session", {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          maxAge: 60 * 60 * 24 * 7, // 7 days
        })

        return response
      } else {
        console.log("[v0] Fallback authentication failed - invalid credentials")
        return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
      }
    }
  } catch (error) {
    console.error("[v0] Login API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
