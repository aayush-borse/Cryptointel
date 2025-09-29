"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"

interface User {
  username: string
  isAdmin: boolean
}

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (username: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    try {
      console.log("[v0] Checking authentication status...")
      const response = await fetch("/api/auth/check", {
        credentials: "include",
      })

      if (response.ok) {
        const data = await response.json()
        if (data.authenticated) {
          console.log("[v0] User authenticated:", data.user)
          setUser({ username: data.user || "admin", isAdmin: true })
        } else {
          console.log("[v0] User not authenticated")
          setUser(null)
        }
      } else {
        console.log("[v0] Auth check failed with status:", response.status)
        setUser(null)
      }
    } catch (error) {
      console.log("[v0] Auth check error:", error)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  const login = async (username: string, password: string) => {
    console.log("[v0] Attempting login for user:", username)
    const response = await fetch("/api/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ username, password }),
    })

    if (!response.ok) {
      const error = await response.json()
      console.log("[v0] Login failed:", error)
      throw new Error(error.error || "Login failed")
    }

    const data = await response.json()
    console.log("[v0] Login successful:", data)
    setUser({ username: data.user || username, isAdmin: true })
  }

  const logout = async () => {
    try {
      console.log("[v0] Logging out...")
      await fetch("/api/logout", {
        method: "POST",
        credentials: "include",
      })
    } catch (error) {
      console.error("[v0] Logout error:", error)
    } finally {
      setUser(null)
    }
  }

  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
