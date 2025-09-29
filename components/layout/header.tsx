"use client"

import { useAuth } from "@/components/auth-provider"
import { useAI } from "@/components/ai/ai-provider"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { ThemeToggle } from "@/components/theme-toggle"
import { LogOut, User, Bot } from "lucide-react"

export function Header() {
  const { user, logout } = useAuth()
  const { toggleAssistant, isAssistantOpen } = useAI()

  const handleLogout = async () => {
    await logout()
  }

  return (
    <header className="border-b bg-card px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <h2 className="text-lg font-semibold">Cryptocurrency Intelligence Platform</h2>
        </div>

        <div className="flex items-center space-x-4">
          <Button
            variant={isAssistantOpen ? "default" : "outline"}
            size="sm"
            onClick={toggleAssistant}
            className="flex items-center gap-2"
          >
            <Bot className="h-4 w-4" />
            AI Assistant
          </Button>

          <ThemeToggle />

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                <Avatar className="h-8 w-8">
                  <AvatarFallback>{user?.username?.charAt(0).toUpperCase() || "U"}</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <DropdownMenuItem className="flex items-center">
                <User className="mr-2 h-4 w-4" />
                <span>{user?.username}</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleLogout} className="flex items-center">
                <LogOut className="mr-2 h-4 w-4" />
                <span>Log out</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}
