"use client"

import type React from "react"

import { useState } from "react"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Badge } from "@/components/ui/badge"
import { Bot, User, Send, Minimize2, Maximize2 } from "lucide-react"

interface AIAssistantProps {
  isMinimized?: boolean
  onToggleMinimize?: () => void
}

export function AIAssistant({ isMinimized = false, onToggleMinimize }: AIAssistantProps) {
  const [input, setInput] = useState("")

  const { messages, sendMessage, status } = useChat({
    transport: new DefaultChatTransport({ api: "/api/chat" }),
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (input.trim() && status !== "in_progress") {
      sendMessage({ text: input })
      setInput("")
    }
  }

  const getQuickActions = () => [
    "Analyze this wallet address for risk",
    "Show me recent high-risk transactions",
    "Explain the network connections",
    "Generate a risk assessment report",
    "Find similar entities in the database",
  ]

  if (isMinimized) {
    return (
      <Card className="fixed bottom-4 right-4 w-80 shadow-lg border-2">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-blue-500" />
              <CardTitle className="text-sm">CryptoIntel AI</CardTitle>
              <Badge variant="secondary" className="text-xs">
                Online
              </Badge>
            </div>
            <Button variant="ghost" size="sm" onClick={onToggleMinimize} className="h-6 w-6 p-0">
              <Maximize2 className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
      </Card>
    )
  }

  return (
    <Card className="fixed bottom-4 right-4 w-96 h-[500px] shadow-lg border-2 flex flex-col">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-blue-500" />
            <CardTitle className="text-sm">CryptoIntel AI Assistant</CardTitle>
            <Badge variant="secondary" className="text-xs">
              Online
            </Badge>
          </div>
          <Button variant="ghost" size="sm" onClick={onToggleMinimize} className="h-6 w-6 p-0">
            <Minimize2 className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col p-3 gap-3">
        <ScrollArea className="flex-1 pr-3">
          <div className="space-y-3">
            {messages.length === 0 && (
              <div className="text-center py-4">
                <Bot className="h-8 w-8 text-blue-500 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground mb-3">
                  Hi! I'm your CryptoIntel AI assistant. I can help you analyze transactions, assess risks, and
                  understand blockchain data.
                </p>
                <div className="space-y-1">
                  <p className="text-xs font-medium text-muted-foreground">Quick actions:</p>
                  {getQuickActions()
                    .slice(0, 3)
                    .map((action, index) => (
                      <Button
                        key={index}
                        variant="outline"
                        size="sm"
                        className="w-full text-xs h-7 bg-transparent"
                        onClick={() => {
                          setInput(action)
                          sendMessage({ text: action })
                        }}
                      >
                        {action}
                      </Button>
                    ))}
                </div>
              </div>
            )}

            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex gap-2 ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div className={`flex gap-2 max-w-[80%] ${message.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
                  <div className="flex-shrink-0">
                    {message.role === "user" ? (
                      <User className="h-6 w-6 text-gray-500" />
                    ) : (
                      <Bot className="h-6 w-6 text-blue-500" />
                    )}
                  </div>
                  <div
                    className={`rounded-lg px-3 py-2 text-sm ${
                      message.role === "user" ? "bg-blue-500 text-white" : "bg-muted text-foreground"
                    }`}
                  >
                    {message.parts.map((part, index) => {
                      if (part.type === "text") {
                        return <div key={index}>{part.text}</div>
                      }
                      return null
                    })}
                  </div>
                </div>
              </div>
            ))}

            {status === "in_progress" && (
              <div className="flex gap-2 justify-start">
                <Bot className="h-6 w-6 text-blue-500" />
                <div className="bg-muted rounded-lg px-3 py-2 text-sm">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" />
                    <div
                      className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"
                      style={{ animationDelay: "0.1s" }}
                    />
                    <div
                      className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"
                      style={{ animationDelay: "0.2s" }}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        <form onSubmit={handleSubmit} className="flex gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about crypto analysis..."
            disabled={status === "in_progress"}
            className="flex-1 text-sm"
          />
          <Button type="submit" size="sm" disabled={!input.trim() || status === "in_progress"} className="px-3">
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
