"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { usePage, Link } from "@inertiajs/react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetDescription } from "@/components/ui/sheet"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { ScrollArea } from "@/components/ui/scroll-area"
import { userRoleType } from "@/types"

interface NavItem {
  href: string
  label: string
  icon: React.ElementType
}

interface AppSidebarProps {
  navItems: NavItem[]
  userRole: userRoleType
  mobileMenuTrigger?: React.ReactNode
  isMobileMenuOpen?: boolean
  setIsMobileMenuOpen?: (open: boolean) => void
  mobileMenuHeader?: React.ReactNode
}

export function AppSidebar({navItems, userRole, mobileMenuTrigger,isMobileMenuOpen, setIsMobileMenuOpen, mobileMenuHeader,}: AppSidebarProps) {
  const pathname = usePage().url
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)

  useEffect(() => {
    // Load sidebar state from localStorage on component mount
    const savedState = localStorage.getItem(`${userRole}-sidebar-collapsed`)
    if (savedState !== null) {
      setIsSidebarCollapsed(savedState === "true")
    }
  }, [userRole])

  useEffect(() => {
    // Update CSS variable for main content margin
    document.documentElement.style.setProperty(
      "--sidebar-width",
      isSidebarCollapsed ? "var(--sidebar-width-collapsed)" : "16rem",
    )
  }, [isSidebarCollapsed])

  const toggleSidebar = () => {
    const newState = !isSidebarCollapsed
    setIsSidebarCollapsed(newState)
    localStorage.setItem(`${userRole}-sidebar-collapsed`, String(newState))
  }

  return (
    <>
      {/* Mobile Sidebar */}
      {mobileMenuTrigger && (
        <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
          <SheetTrigger asChild>{mobileMenuTrigger}</SheetTrigger>
          <SheetContent side="left" className="p-0 w-72">
            <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
            <SheetDescription className="sr-only">
              Application navigation menu containing links to different sections
            </SheetDescription>
            {mobileMenuHeader}
            <ScrollArea className="h-[calc(100vh-4rem)]">
              <nav className="flex flex-col gap-2 p-4">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:text-primary relative group",
                      pathname === item.href ? "bg-primary/10 font-medium text-primary" : "text-muted-foreground",
                    )}
                    onClick={() => setIsMobileMenuOpen?.(false)}
                  >
                    {pathname === item.href && (
                      <span
                        className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary rounded-r-full"
                        aria-hidden="true"
                      />
                    )}
                    <item.icon className="h-4 w-4" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                ))}
              </nav>
            </ScrollArea>
          </SheetContent>
        </Sheet>
      )}

      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden md:flex fixed top-16 bottom-0 left-0 border-r bg-background z-30 flex-col transition-all duration-300 ease-in-out",
          isSidebarCollapsed ? "sidebar-collapsed" : "sidebar-expanded",
        )}
      >
        <ScrollArea className="flex-1">
          <nav className="flex flex-col gap-2 p-4">
            <TooltipProvider delayDuration={0}>
              {navItems.map((item) => (
                <Tooltip key={item.href}>
                  <TooltipTrigger asChild>
                    <Link
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:text-primary relative group",
                        pathname === item.href ? "bg-primary/10 font-medium text-primary" : "text-muted-foreground",
                      )}
                      aria-current={pathname === item.href ? "page" : undefined}
                    >
                      {pathname === item.href && (
                        <span
                          className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-primary rounded-r-full"
                          aria-hidden="true"
                        />
                      )}
                      <item.icon className={cn("h-4 w-4", isSidebarCollapsed ? "mx-auto" : "")} aria-hidden="true" />
                      {!isSidebarCollapsed && <span>{item.label}</span>}
                    </Link>
                  </TooltipTrigger>
                  {isSidebarCollapsed && (
                    <TooltipContent side="right" className="font-normal">
                      {item.label}
                    </TooltipContent>
                  )}
                </Tooltip>
              ))}
            </TooltipProvider>
          </nav>
        </ScrollArea>

        <div className="p-4 border-t bg-background">
          <Button
            variant="outline"
            size="sm"
            onClick={toggleSidebar}
            className="w-full flex items-center justify-center"
            aria-label={isSidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isSidebarCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <>
                <ChevronLeft className="h-4 w-4 mr-2" />
                <span>Collapse</span>
              </>
            )}
          </Button>
        </div>
      </aside>
    </>
  )
}

