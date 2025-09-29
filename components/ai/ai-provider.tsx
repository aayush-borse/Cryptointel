"use client"

import { createContext, useContext, useState, type ReactNode } from "react"

interface AIContextType {
  isAssistantOpen: boolean
  isAssistantMinimized: boolean
  toggleAssistant: () => void
  toggleMinimize: () => void
  askAI: (query: string) => void
}

const AIContext = createContext<AIContextType | undefined>(undefined)

export function AIProvider({ children }: { children: ReactNode }) {
  const [isAssistantOpen, setIsAssistantOpen] = useState(false)
  const [isAssistantMinimized, setIsAssistantMinimized] = useState(false)

  const toggleAssistant = () => {
    setIsAssistantOpen(!isAssistantOpen)
    if (!isAssistantOpen) {
      setIsAssistantMinimized(false)
    }
  }

  const toggleMinimize = () => {
    setIsAssistantMinimized(!isAssistantMinimized)
  }

  const askAI = (query: string) => {
    setIsAssistantOpen(true)
    setIsAssistantMinimized(false)
    // The query will be handled by the AIAssistant component
  }

  return (
    <AIContext.Provider
      value={{
        isAssistantOpen,
        isAssistantMinimized,
        toggleAssistant,
        toggleMinimize,
        askAI,
      }}
    >
      {children}
    </AIContext.Provider>
  )
}

export function useAI() {
  const context = useContext(AIContext)
  if (context === undefined) {
    throw new Error("useAI must be used within an AIProvider")
  }
  return context
}
