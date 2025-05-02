import type React from "react"

import { useEffect, useState } from "react"
import { usePage, Link } from "@inertiajs/react"
import {
  CalendarIcon,
  FileTextIcon,
  SettingsIcon,
  UserIcon,
  BellIcon,
  LogOutIcon,
  MenuIcon,
  X,
  SearchIcon,
  LayoutDashboardIcon,
  ClipboardListIcon,
  UsersIcon,
  HeartPulseIcon,
  BuildingIcon,
  ShieldIcon,
  HelpCircleIcon,
  MicroscopeIcon,
  TestTubeIcon,
  CreditCardIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { AppSidebar } from "./app-sidebar"
import { SharedData, userRoleType } from "@/types"
import { Toaster } from "@/components/ui/sonner"
import { toast } from "sonner"

interface DashboardLayoutProps {
  children: React.ReactNode
  userAvatar?: string
}

export default function MainLayout({ children, userAvatar }: DashboardLayoutProps) {
  const auth = usePage<SharedData>().props.auth;
  const props = usePage<SharedData>().props;
  const userRole = auth.user.role; 
  const userName = auth.user.name;
 
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [notificationCount] = useState(3)
  const [isSidebarCollapsed] = useState(false)

  useEffect(() => {
    if (props.flash.message) {
      toast.success(props.flash.message)
    }
  }, [props.flash.message])

  // Define navigation items based on user role
  const getNavItems = () => {
    switch (userRole) {
      case "client":
        return [
          { href: "/patient/dashboard", label: "Dashboard", icon: LayoutDashboardIcon },
          { href: "/patient/appointments", label: "My Appointments", icon: CalendarIcon },
          { href: "/patient/results", label: "My Results", icon: FileTextIcon },
          { href: "/patient/history", label: "Medical History", icon: FileTextIcon },
          { href: "/patient/settings", label: "Settings", icon: SettingsIcon },
        ]
      case "lab_owner":
        return [
          { href: "/laboratory/dashboard", label: "Dashboard", icon: LayoutDashboardIcon },
          { href: "/laboratory/appointments", label: "Appointments", icon: CalendarIcon },
          { href: "/laboratory/results", label: "Test Results", icon: FileTextIcon },
          { href: "/laboratory/patients", label: "Patients", icon: UserIcon },
          { href: "/laboratory/settings", label: "Settings", icon: SettingsIcon },
        ]
      case "admin":
        return [
          { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboardIcon },
          { href: "/admin/labs", label: "Manage Labs", icon: BuildingIcon },
          { href: "/admin/users", label: "Manage Users", icon: UsersIcon },
          { href: "/admin/tests", label: "Manage Tests", icon: TestTubeIcon },
          { href: "/admin/payments", label: "Payments", icon: CreditCardIcon },
          { href: "/admin/settings", label: "Settings", icon: SettingsIcon },
        ]
      default:
        return []
    }
  }

  const navItems = getNavItems()

  // Get the appropriate icon for the user role
  const getRoleIcon = () => {
    switch (userRole) {
      case "client":
        return UserIcon
      case "lab_owner":
        return MicroscopeIcon
      case "admin":
        return ShieldIcon
      default:
        return UserIcon
    }
  }

  const RoleIcon = getRoleIcon()

  // Get the appropriate title for the user role
  const getRoleTitle = () => {
    switch (userRole) {
      case "client":
        return "Patient Portal"
      case "lab_owner":
        return "Laboratory Portal"
      case "admin":
        return "Admin Portal"
      default:
        return "MediTest Portal"
    }
  }

  const mobileMenuTrigger = (
    <Button variant="outline" size="icon" className="md:hidden" aria-label="Open menu">
      <MenuIcon className="h-5 w-5" />
    </Button>
  )

  const mobileMenuHeader = (
    <div className="flex h-16 items-center border-b px-4">
      <Link href="/" className="flex items-center gap-2 font-semibold">
        <RoleIcon className="h-6 w-6 text-primary" />
        <span>{getRoleTitle()}</span>
      </Link>
      <Button
        variant="ghost"
        size="icon"
        className="ml-auto"
        onClick={() => setIsMobileMenuOpen(false)}
        aria-label="Close menu"
      >
        <X className="h-5 w-5" />
      </Button>
    </div>
  )

    
  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Header - Fixed at the top */}
      <header className="fixed top-0 left-0 right-0 z-40 flex h-16 items-center gap-4 border-b bg-background px-4 md:px-6 shadow-sm">
        <AppSidebar
          navItems={navItems}
          userRole={userRole as userRoleType}
          mobileMenuTrigger={mobileMenuTrigger}
          isMobileMenuOpen={isMobileMenuOpen}
          setIsMobileMenuOpen={setIsMobileMenuOpen}
          mobileMenuHeader={mobileMenuHeader}
        />

        <Link href="/" className="flex items-center gap-2 font-semibold">
          <RoleIcon className="h-6 w-6 text-primary" />
          <span className="hidden md:inline">{getRoleTitle()}</span>
          <span className="md:hidden">MediTest</span>
        </Link>

        <div className="relative ml-auto flex-1 max-w-md hidden md:flex">
          <SearchIcon className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input type="search" placeholder="Search..." className="pl-8 bg-muted/40 border-none" />
        </div>

        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="relative">
                <BellIcon className="h-5 w-5" />
                {notificationCount > 0 && (
                  <Badge
                    variant="destructive"
                    className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-[10px]"
                  >
                    {notificationCount}
                  </Badge>
                )}
                <span className="sr-only">Notifications</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
              <DropdownMenuLabel className="flex items-center justify-between">
                <span>Notifications</span>
                <Button variant="ghost" size="sm" className="h-auto p-0 text-xs font-normal">
                  Mark all as read
                </Button>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <div className="max-h-80 overflow-y-auto">
                <NotificationItem
                  title="New appointment scheduled"
                  description="Your CBC test is scheduled for tomorrow at 10:00 AM"
                  time="10 min ago"
                  isUnread
                />
                <NotificationItem
                  title="Test results ready"
                  description="Your thyroid panel results are ready for review"
                  time="1 hour ago"
                  isUnread
                />
                <NotificationItem
                  title="Doctor's note"
                  description="Dr. Johnson has added a note to your recent test results"
                  time="3 hours ago"
                  isUnread
                />
                <NotificationItem
                  title="Appointment reminder"
                  description="Don't forget your appointment tomorrow at LifeCare Diagnostics"
                  time="Yesterday"
                />
              </div>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link
                  href={`/dashboard/${userRole}/notifications`}
                  className="w-full cursor-pointer justify-center text-center"
                >
                  View all notifications
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="rounded-full h-8 w-8 ml-1">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={userAvatar || "/placeholder.svg?height=32&width=32"} alt={userName} />
                  <AvatarFallback>{userName.substring(0, 2).toUpperCase()}</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>{userName}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <SettingsIcon className="mr-2 h-4 w-4" />
                <Link href="/settings">Settings</Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/auth/login" className="w-full cursor-pointer">
                  <LogOutIcon className="mr-2 h-4 w-4" />
                  <Link method="post" href={route('logout')}>Logout</Link>
                </Link>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      {/* Main content area with fixed sidebar */}
      <div className="pt-16 flex flex-1 relative">
        {/* Main content */}
        <main
          className={cn(
            "flex-1 overflow-auto transition-all duration-300 ease-in-out min-h-[calc(100vh-4rem)]",
            isSidebarCollapsed ? "md:main-content-with-sidebar-collapsed" : "md:main-content-with-sidebar",
          )}
        >
          <div className="container mx-auto p-4 md:p-6 max-w-7xl">
            {children}
            <Toaster position="top-right" />
          </div>
        </main>
      </div>
    </div>
  )
}

interface NotificationItemProps {
  title: string
  description: string
  time: string
  isUnread?: boolean
}

function NotificationItem({ title, description, time, isUnread }: NotificationItemProps) {
  return (
    <div className="flex flex-col items-start p-3 cursor-default hover:bg-accent">
      <div className="flex w-full gap-2">
        <div className={cn("h-2 w-2 mt-1.5 rounded-full shrink-0", isUnread ? "bg-primary" : "bg-transparent")} />
        <div className="flex-1 space-y-1">
          <p className={cn("text-sm leading-none", isUnread ? "font-medium" : "font-normal")}>{title}</p>
          <p className="text-xs text-muted-foreground line-clamp-2">{description}</p>
          <p className="text-xs text-muted-foreground/70">{time}</p>
        </div>
      </div>
    </div>
  )
}
