"use client"

import type React from "react"
import { useAuth } from "@/components/auth-provider"
import { useAI } from "@/components/ai/ai-provider"
import { AIAssistant } from "@/components/ai/ai-assistant"
import { Sidebar } from "./sidebar"
import { Header } from "./header"
import { LoadingSpinner } from "@/components/ui/loading-spinner"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

interface MainLayoutProps {
  children: React.ReactNode
}

export function MainLayout({ children }: MainLayoutProps) {
  const { user, loading } = useAuth()
  const { isAssistantOpen, isAssistantMinimized, toggleMinimize } = useAI()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login")
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="flex">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <Header />
          <main className="flex-1 p-6">{children}</main>
        </div>
      </div>

      {isAssistantOpen && <AIAssistant isMinimized={isAssistantMinimized} onToggleMinimize={toggleMinimize} />}
    </div>
  )
}
