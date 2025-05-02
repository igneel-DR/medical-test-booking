import { useState } from "react"
import { Bell, Plus, Calendar, FileText, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface HeaderProps {
  userName: string
  daysToNextAppointment: number
  onBookTest: () => void
}

interface Notification {
  id: string
  title: string
  message: string
  time: string
  read: boolean
  type: "appointment" | "result" | "reminder" | "system"
}

export default function   DashboardHeader({ userName, daysToNextAppointment, onBookTest }: HeaderProps) {
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: "1",
      title: "Appointment Reminder",
      message: "Your CBC test is scheduled for tomorrow at 10:30 AM",
      time: "1 hour ago",
      read: false,
      type: "appointment",
    },
    {
      id: "2",
      title: "Test Results Available",
      message: "Your Lipid Profile results are now available",
      time: "3 hours ago",
      read: false,
      type: "result",
    },
    {
      id: "3",
      title: "Doctor's Note",
      message: "Dr. Johnson has added a note to your recent test results",
      time: "Yesterday",
      read: true,
      type: "result",
    },
    {
      id: "4",
      title: "System Update",
      message: "We've updated our privacy policy",
      time: "3 days ago",
      read: true,
      type: "system",
    },
  ])

  const unreadCount = notifications.filter((n) => !n.read).length

  const markAsRead = (id: string) => {
    setNotifications(notifications.map((n) => (n.id === id ? { ...n, read: true } : n)))
  }

  const markAllAsRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, read: true })))
  }

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "appointment":
        return <Calendar className="h-4 w-4 text-blue-500" />
      case "result":
        return <FileText className="h-4 w-4 text-green-500" />
      case "reminder":
        return <Bell className="h-4 w-4 text-amber-500" />
      case "system":
        return <AlertCircle className="h-4 w-4 text-gray-500" />
      default:
        return <Bell className="h-4 w-4" />
    }
  }

  return (
    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div className="flex items-center gap-4">
        <Avatar className="h-16 w-16 border-4 border-white shadow-sm">
          <AvatarImage src="/placeholder.svg?height=64&width=64" alt={userName} />
          <AvatarFallback>
            {userName
              .split(" ")
              .map((n) => n[0])
              .join("")}
          </AvatarFallback>
        </Avatar>
        <div>
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Welcome back, {userName}!</h1>
          <p className="text-muted-foreground">
            {daysToNextAppointment > 0
              ? `Your next appointment is in ${daysToNextAppointment} days`
              : "You don't have any upcoming appointments"}
          </p>
        </div>
      </div>
      <div className="flex gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" className="relative">
              <Bell className="h-4 w-4 mr-2" />
              Notifications
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] text-white">
                  {unreadCount}
                </span>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="w-80" align="end">
            <div className="flex items-center justify-between p-2">
              <DropdownMenuLabel>Notifications</DropdownMenuLabel>
              {unreadCount > 0 && (
                <Button variant="ghost" size="sm" onClick={markAllAsRead} className="h-8 text-xs">
                  Mark all as read
                </Button>
              )}
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuGroup className="max-h-[300px] overflow-y-auto">
              {notifications.length > 0 ? (
                notifications.map((notification) => (
                  <DropdownMenuItem
                    key={notification.id}
                    className="flex flex-col items-start p-3 cursor-default"
                    onClick={() => markAsRead(notification.id)}
                  >
                    <div className="flex w-full">
                      <div className="flex-shrink-0 mr-3 mt-1">{getNotificationIcon(notification.type)}</div>
                      <div className="flex-1">
                        <div className="flex items-start justify-between">
                          <p className={`text-sm font-medium ${notification.read ? "" : "text-primary"}`}>
                            {notification.title}
                          </p>
                          {!notification.read && (
                            <span className="ml-2 flex-shrink-0 h-2 w-2 rounded-full bg-primary"></span>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">{notification.message}</p>
                        <p className="text-xs text-muted-foreground mt-1">{notification.time}</p>
                      </div>
                    </div>
                  </DropdownMenuItem>
                ))
              ) : (
                <div className="p-4 text-center text-muted-foreground">
                  <p>No notifications</p>
                </div>
              )}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem className="justify-center text-center cursor-default">
              <Button variant="ghost" size="sm" className="w-full text-primary">
                View all notifications
              </Button>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <Button onClick={onBookTest}>
          <Plus className="mr-2 h-4 w-4" />
          Book Test
        </Button>
      </div>
    </div>
  )
}

