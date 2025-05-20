import { useEffect, useState, useRef } from "react"
import { usePage, Link, router } from "@inertiajs/react"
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
  UsersIcon,
  BuildingIcon,
  ShieldIcon,
  HelpCircleIcon,
  MicroscopeIcon,
  TestTubeIcon,
  CreditCardIcon,
  ListIcon,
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
import { toast, Toaster } from "sonner"
import axios from "axios"
import { ScrollArea } from "@radix-ui/react-scroll-area"
import ChatNotification from "@/components/ChatNotification"

interface DashboardLayoutProps {
  children: React.ReactNode
  userAvatar?: string
}

interface Notification {
  id: string
  type: string
  notifiable_type: string
  notifiable_id: number
  data: {
    title: string
    description: string
    time?: string
  }
  read_at: string | null
  created_at: string
}

interface ChatUser {
  id: number;
  name: string;
  profile_photo: string;
  last_active_at: string | null;
}

interface ChatMessage {
  id: number;
  content: string;
  created_at: string;
  read_at: string | null;
}

interface ChatConversation {
  user: ChatUser;
  last_message: ChatMessage | null;
  unread_count: number;
}

interface SearchResult {
  id: number;
  title: string;
  description: string;
  type: string;
  url: string;
}

export default function MainLayout({ children, userAvatar }: DashboardLayoutProps) {
  const auth = usePage<SharedData>().props.auth;
  const props = usePage<SharedData>().props;
  const userRole = auth.user.role; 
  const userName = auth.user.name;
 
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [isSidebarCollapsed] = useState(false)
  
  // Search state
  const [searchQuery, setSearchQuery] = useState("")
  const [searchResults, setSearchResults] = useState<SearchResult[]>([])
  const [isSearching, setIsSearching] = useState(false)
  const [showResults, setShowResults] = useState(false)
  const searchRef = useRef<HTMLDivElement>(null)

  // Calculate unread notification count
  const notificationCount = notifications.filter(notification => !notification.read_at).length

  // Fetch notifications
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        setLoading(true)
        const response = await axios.get('/api/notifications')
        setNotifications(response.data)
        setLoading(false)
      } catch (error) {
        console.error('Failed to fetch notifications:', error)
        setLoading(false)
      }
    }

    fetchNotifications()
    
    // Set up interval to refresh notifications (every 30 seconds)
    const intervalId = setInterval(fetchNotifications, 30000)
    
    // Clear interval on component unmount
    return () => clearInterval(intervalId)
  }, [])

  // Mark a single notification as read
  const markAsRead = async (id: string) => {
    try {
      await axios.post(`/api/notifications/${id}/read`)
      
      // Update local state
      setNotifications(prevNotifications => 
        prevNotifications.map(notification => 
          notification.id === id 
            ? { ...notification, read_at: new Date().toISOString() } 
            : notification
        )
      )
    } catch (error) {
      console.error('Failed to mark notification as read:', error)
    }
  }
  
  // Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      await axios.post('/api/notifications/mark-all-read')
      
      // Update local state
      setNotifications(prevNotifications => 
        prevNotifications.map(notification => ({
          ...notification,
          read_at: notification.read_at || new Date().toISOString()
        }))
      )
      
      toast.success('All notifications marked as read')
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error)
      toast.error('Failed to mark notifications as read')
    }
  }
  
  // Format relative time
  const formatRelativeTime = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000)
    
    if (diffInSeconds < 60) {
      return 'Just now'
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60)
      return `${minutes} min ago`
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600)
      return `${hours} hour${hours > 1 ? 's' : ''} ago`
    } else if (diffInSeconds < 604800) {
      const days = Math.floor(diffInSeconds / 86400)
      return `${days} day${days > 1 ? 's' : ''} ago`
    } else {
      return date.toLocaleDateString()
    }
  }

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
          //{ href: "/patient/history", label: "Medical History", icon: FileTextIcon },
          //{ href: "/patient/settings", label: "Settings", icon: SettingsIcon },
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
      case "assistant":
        return [
          { href: "/assistant/dashboard", label: "Dashboard", icon: LayoutDashboardIcon },
          { href: "/assistant/appointments", label: "Appointments", icon: CalendarIcon },
        ]
      default:
        return []
    }
  }

  const navItems = getNavItems()

  const getRoleIcon = () => {
    switch (userRole) {
      case "client":
        return <UserIcon className="h-4 w-4 mr-2 text-primary" />
      case "lab_owner":
        return <MicroscopeIcon className="h-4 w-4 mr-2 text-primary" />
      case "admin":
        return <ShieldIcon className="h-4 w-4 mr-2 text-primary" />
      default:
        return <UserIcon className="h-4 w-4 mr-2 text-primary" />
    }
  }
  
  const getRoleTitle = () => {
    switch (userRole) {
      case "client":
        return "Patient"
      case "lab_owner":
        return "Laboratory Owner"
      case "admin":
        return "Administrator"
      default:
        return "User"
    }
  }

  const GetViewAllNotifications = () => {
    switch (userRole) {
      case "client":
        return "/patient/notifications";
      case "lab_owner":
        return "/laboratory/notifications";
      case "admin":
        return "/admin/notifications";
      default:
        return "/notifications";
    }
  };

  const RoleIcon = getRoleIcon()

  const mobileMenuTrigger = (
    <Button variant="outline" size="icon" className="md:hidden" aria-label="Open menu">
      <MenuIcon className="h-5 w-5" />
    </Button>
  )

  const mobileMenuHeader = (
    <div className="flex h-16 items-center border-b px-4">
      <Link href="/" className="flex items-center gap-2 font-semibold">
        {RoleIcon}
        <span>{getRoleTitle()}</span>
      </Link>
    </div>
  )

  // Handle search input change
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value
    setSearchQuery(query)
    
    if (query.length > 2) {
      performSearch(query)
    } else {
      setSearchResults([])
      setShowResults(false)
    }
  }

  // Perform search based on user role
  const performSearch = async (query: string) => {
    if (query.length < 3) return
    
    setIsSearching(true)
    setShowResults(true)
    
    try {
      const endpoint = `/api/search?query=${encodeURIComponent(query)}&role=${userRole}`
      const response = await axios.get(endpoint)
      setSearchResults(response.data)
    } catch (error) {
      console.error('Search error:', error)
      // Provide fallback content when search fails
      setSearchResults([
        {
          id: 0,
          title: 'Search temporarily unavailable',
          description: 'Please try again later or navigate using the menu.',
          type: 'error',
          url: '#'
        }
      ])
      toast.error('Search is currently unavailable. Please try again later.')
    } finally {
      setIsSearching(false)
    }
  }

  // Handle search form submission
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.length > 2) {
      // Navigate to search results page
      const searchPath = getSearchPath()
      router.get(`${searchPath}?q=${encodeURIComponent(searchQuery)}`)
      setShowResults(false)
    }
  }

  // Get search path based on user role
  const getSearchPath = () => {
    switch (userRole) {
      case "client":
        return "/patient/search"
      case "lab_owner":
        return "/laboratory/search"
      case "admin":
        return "/admin/search"
      default:
        return "/search"
    }
  }

  // Close search results when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false)
      }
    }
    
    document.addEventListener("mousedown", handleClickOutside)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
    }
  }, [])

  return (
    <div className="flex h-screen overflow-hidden bg-background">

      <div className="flex flex-col flex-1 w-0 overflow-hidden">
      <header className="fixed top-0 left-0 right-0 z-40 flex h-16 items-center justify-between gap-4 border-b bg-background px-4 md:px-6 shadow-sm">
          {/* Left Side */}

          <div className="flex items-center flex-shrink-0">
            <AppSidebar
              navItems={navItems}
              userRole={userRole as userRoleType}
              mobileMenuTrigger={mobileMenuTrigger}
              isMobileMenuOpen={isMobileMenuOpen}
              setIsMobileMenuOpen={setIsMobileMenuOpen}
              mobileMenuHeader={mobileMenuHeader}
            />
            <Link href="/" className="flex items-center gap-2 font-semibold ml-2">
              {RoleIcon}
              <span className="hidden md:inline">{getRoleTitle()}</span>
              <span className="md:hidden">MediTest</span>
            </Link>
          </div>

          {/* Search input (hidden on mobile) */}
          <div className="hidden lg:flex lg:w-full max-w-md relative" ref={searchRef}>
            <form onSubmit={handleSearchSubmit} className="w-full">
              <label htmlFor="search" className="sr-only">
                Search
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                  <SearchIcon className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
                </div>
                <Input
                  id="search"
                  name="search"
                  className="block w-full rounded-md pl-10"
                  placeholder="Search tests, appointments, patients..."
                  type="search"
                  value={searchQuery}
                  onChange={handleSearchChange}
                />
              </div>
              
              {/* Search Results Dropdown */}
              {showResults && (
                <div className="absolute top-full left-0 w-full mt-1 bg-background rounded-md shadow-lg border z-50 max-h-80 overflow-y-auto">
                  {isSearching ? (
                    <div className="p-4 text-center">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-muted-foreground mx-auto"></div>
                      <p className="mt-2 text-sm text-muted-foreground">Searching...</p>
                    </div>
                  ) : searchResults.length === 0 ? (
                    <div className="p-4 text-center">
                      <p className="text-sm text-muted-foreground">No results found</p>
                    </div>
                  ) : (
                    <div className="py-2">
                      {searchResults.map((result) => (
                        <Link
                          key={`${result.type}-${result.id}`}
                          href={result.url}
                          className="block px-4 py-2 hover:bg-muted"
                          onClick={() => setShowResults(false)}
                        >
                          <div className="flex items-start">
                            <div className="flex-shrink-0 mr-3">
                              {result.type === 'appointment' && <CalendarIcon className="h-5 w-5 text-blue-500" />}
                              {result.type === 'test' && <TestTubeIcon className="h-5 w-5 text-green-500" />}
                              {result.type === 'patient' && <UserIcon className="h-5 w-5 text-purple-500" />}
                              {result.type === 'lab' && <BuildingIcon className="h-5 w-5 text-amber-500" />}
                              {result.type === 'result' && <FileTextIcon className="h-5 w-5 text-red-500" />}
                            </div>
                            <div>
                              <p className="text-sm font-medium text-foreground">{result.title}</p>
                              <p className="text-xs text-muted-foreground">{result.description}</p>
                            </div>
                            <div className="ml-auto">
                              <Badge variant="outline" className="text-xs">
                                {result.type.charAt(0).toUpperCase() + result.type.slice(1)}
                              </Badge>
                            </div>
                          </div>
                        </Link>
                      ))}
                      <div className="px-4 py-2 border-t">
                        <Link
                          href={`${getSearchPath()}?q=${encodeURIComponent(searchQuery)}`}
                          className="text-sm text-blue-600 hover:text-blue-800"
                          onClick={() => setShowResults(false)}
                        >
                          View all results
                        </Link>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </form>
          </div>

          {/* Right-side header items */}
          <div className="flex items-center">
            {/* Messages icon with notifications */}
            <ChatNotification userId={auth.user.id} />

            {/* Notifications icon */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                  <BellIcon className="h-5 w-5 text-muted-foreground" />
                  {notificationCount > 0 && (
                    <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-medium text-white">
                      {notificationCount > 99 ? '99+' : notificationCount}
                    </span>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-80" align="end">
                <DropdownMenuLabel className="flex items-center justify-between">
                  <span>Notifications</span>
                  <Link href={GetViewAllNotifications()} className="text-xs text-blue-600 hover:text-blue-800">
                    View All
                  </Link>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {loading ? (
                  <div className="px-4 py-8 text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-muted-foreground mx-auto"></div>
                    <p className="mt-2 text-sm text-muted-foreground">Loading notifications...</p>
                  </div>
                ) : notifications.length === 0 ? (
                  <div className="px-4 py-8 text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                      <BellIcon className="h-6 w-6 text-muted-foreground" />
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">No new notifications</p>
                  </div>
                ) : (
                  <>
                    {notificationCount > 0 && (
                      <button
                        onClick={markAllAsRead}
                        className="w-full text-xs text-blue-600 hover:text-blue-800 px-4 py-2 text-right"
                      >
                        Mark all as read
                      </button>
                    )}
                    <ScrollArea className="max-h-[320px]">
                      {notifications.slice(0, 6).map((notification) => (
                        <div
                          key={notification.id}
                          className={cn(
                            "px-4 py-3",
                            !notification.read_at && "bg-blue-50 dark:bg-blue-950/30"
                          )}
                        >
                          <div className="flex justify-between">
                            <p className="text-sm font-medium text-foreground">{notification.data.title}</p>
                            <button
                              onClick={() => markAsRead(notification.id)}
                              className={cn(
                                "text-xs text-muted-foreground",
                                !notification.read_at && "text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                              )}
                            >
                              {notification.read_at ? 'Read' : 'Mark as read'}
                            </button>
                          </div>
                          <p className="mt-1 text-sm text-muted-foreground">{notification.data.description}</p>
                          <p className="mt-1 text-xs text-muted-foreground/70">{formatRelativeTime(notification.created_at)}</p>
                        </div>
                      ))}
                    </ScrollArea>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* User dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="ml-2 h-10 flex items-center">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={userAvatar || auth.user.profile_photo as string} alt={userName} />
                    <AvatarFallback>{userName[0]}</AvatarFallback>
                  </Avatar>
                  <div className="ml-2 hidden lg:flex flex-col items-start">
                    <span className="text-sm font-medium">{userName}</span>
                    <span className="text-xs text-muted-foreground flex items-center">
                      {getRoleIcon()}
                      {getRoleTitle()}
                    </span>
                  </div>
                  <div className="ml-2">
                    <span><ListIcon className="h-4 w-4" /></span>
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <Link
                    href="/settings/profile"
                    className="flex items-center w-full"
                  >
                    <UserIcon className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Link
                    href="/settings"
                    className="flex items-center w-full"
                  >
                    <SettingsIcon className="mr-2 h-4 w-4" />
                    <span>Settings</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Link
                    href="/help"
                    className="flex items-center w-full"
                  >
                    <HelpCircleIcon className="mr-2 h-4 w-4" />
                    <span>Help</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <Link
                    href="/logout"
                    method="post"
                    as="button"
                    className="flex items-center w-full text-red-600"
                  >
                    <LogOutIcon className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </Link>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

         {/* Main content area with fixed sidebar */}
      <div className="pt-16 flex flex-1 relative overflow-hidden">
        {/* Main content */}
        <main className={cn(
            "flex-1 overflow-auto transition-all duration-300 ease-in-out min-h-[calc(100vh-4rem)]",
            "ml-0 md:ml-[var(--sidebar-width)]"
          )}
        >
          <div className="container mx-auto p-4 md:p-6 max-w-7xl">
            {children}
            <Toaster position="top-right" />
          </div>
        </main>
        </div>
      </div>
    </div>
  )
}