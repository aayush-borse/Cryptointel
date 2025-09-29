import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const backendUrl = process.env.BACKEND_URL || "http://localhost:5000"

    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 5000)

      const response = await fetch(`${backendUrl}/logout`, {
        method: "POST",
        headers: {
          Cookie: request.headers.get("cookie") || "",
          "Content-Type": "application/json",
        },
        signal: controller.signal,
      })

      clearTimeout(timeoutId)

      const data = await response.json()
      const nextResponse = NextResponse.json(data)

      // Forward the cookie clearing from the backend
      const setCookieHeader = response.headers.get("set-cookie")
      if (setCookieHeader) {
        nextResponse.headers.set("set-cookie", setCookieHeader)
      }

      return nextResponse
    } catch (backendError) {
      console.log("[v0] Backend not available for logout, clearing fallback session:", backendError)

      const response = NextResponse.json({ success: true, message: "Logged out (fallback mode)" })

      // Clear the fallback session cookie
      response.cookies.set("session", "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 0, // Expire immediately
      })

      return response
    }
  } catch (error) {
    console.error("[v0] Logout API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
