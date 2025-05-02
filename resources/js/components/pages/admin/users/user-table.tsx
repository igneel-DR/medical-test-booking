import { JSX, useState, type Dispatch, type SetStateAction } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { MoreHorizontal, Edit, Trash2, Mail, CheckCircle, XCircle, Eye } from "lucide-react"
import type { User } from "./types"
import React from "react"
import { router } from "@inertiajs/react"
import { toast } from "sonner"

interface UserTableProps {
  users: User[]
  isLoading: boolean
  selectedUsers: number[]
  setSelectedUsers: Dispatch<SetStateAction<number[]>>
  setCurrentUser: Dispatch<SetStateAction<User | null>>
  setIsEditUserModalOpen: Dispatch<SetStateAction<boolean>>
  setIsDeleteConfirmOpen: Dispatch<SetStateAction<boolean>>
}

export function UserTable({
  users,
  isLoading,
  selectedUsers,
  setSelectedUsers,
  setCurrentUser,
  setIsEditUserModalOpen,
  setIsDeleteConfirmOpen,
}: UserTableProps): JSX.Element {
  const [expandedUser, setExpandedUser] = useState<number | null>(null)

  const toggleUserSelection = (userId: number): void => {
    if (selectedUsers.includes(userId)) {
      setSelectedUsers(selectedUsers.filter((id) => id !== userId))
    } else {
      setSelectedUsers([...selectedUsers, userId])
    }
  }

  const toggleAllUsers = (): void => {
    if (selectedUsers.length === users.length) {
      setSelectedUsers([])
    } else {
      setSelectedUsers(users.map((user) => user.id))
    }
  }

  const handleEditUser = (user: User): void => {
    setCurrentUser(user)
    setIsEditUserModalOpen(true)
  }

  const handleDeleteUser = (userId: number): void => {
    setSelectedUsers([userId])
    setIsDeleteConfirmOpen(true)
  }

  const handleSendEmail = (user: User): void => {
    router.visit(route('chat.show', user.id))
  }

  const handleToggleStatus = (user: User): void => {
    const newStatus = user.status === "active" ? "inactive" : "active"
    
    router.patch(route('users.update-status', user.id), { 
      status: newStatus 
    }, {
      //preserveState: true,
      onSuccess: () => {
        toast.success(`User status updated to ${newStatus}`)
      },
      onError: (errors) => {
        console.error('Update errors:', errors)
        toast.error("Failed to update user status: " + Object.values(errors).join(', '))
      }
    })
  }

  const getRoleColor = (role: User["role"]): string => {
    switch (role) {
      case "client":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
      case "lab_owner":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-300"
    }
  }

  const getStatusColor = (status: User["status"]): string => {
    return status === "active"
      ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
      : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
  }

  const getInitials = (name: string): string => {
    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .substring(0, 2)
  }

  if (isLoading) {
    return <UserTableSkeleton />
  }

  return (
    <div className="rounded-md border shadow-sm overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="w-[50px]">
              <input
                type="checkbox"
                className="rounded border-gray-300"
                onChange={toggleAllUsers}
                checked={selectedUsers.length === users.length && users.length > 0}
                disabled={users.length === 0}
              />
            </TableHead>
            <TableHead>User</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Last Active</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                No users found. Try adjusting your search or filters.
              </TableCell>
            </TableRow>
          ) : (
            <>
              {users.map((user, index) => (
                <React.Fragment key={user.id}>
                  <motion.tr
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className="border-b hover:bg-muted/50 transition-colors cursor-pointer"
                    onClick={() => setExpandedUser(expandedUser === user.id ? null : user.id)}
                  >
                    <TableCell className="p-4" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        className="rounded border-gray-300"
                        checked={selectedUsers.includes(user.id)}
                        onChange={() => toggleUserSelection(user.id)}
                      />
                    </TableCell>
                    <TableCell className="p-4">
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarImage src={user.avatar} alt={user.name} />
                          <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="font-medium">{user.name}</div>
                          <div className="text-sm text-muted-foreground">{user.email}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="p-4">
                      <Badge variant="outline" className={`${getRoleColor(user.role)} border-0`}>
                        {user.role.replace("_", " ")}
                      </Badge>
                    </TableCell>
                    <TableCell className="p-4">
                      <Badge variant="outline" className={`${getStatusColor(user.status)} border-0`}>
                        {user.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="p-4 text-sm text-muted-foreground">{user.lastActive}</TableCell>
                    <TableCell className="p-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => handleEditUser(user)}>
                            <Edit className="mr-2 h-4 w-4" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleSendEmail(user)}>
                            <Mail className="mr-2 h-4 w-4" /> Send Email
                          </DropdownMenuItem>
                          {user.status === "active" ? (
                            <DropdownMenuItem onClick={() => handleToggleStatus(user)}>
                              <XCircle className="mr-2 h-4 w-4" /> Deactivate
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem onClick={() => handleToggleStatus(user)}>
                              <CheckCircle className="mr-2 h-4 w-4" /> Activate
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-red-600" onClick={() => handleDeleteUser(user.id)}>
                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </motion.tr>
                  <AnimatePresence>
                    {expandedUser === user.id && (
                      <motion.tr
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <TableCell colSpan={6} className="bg-muted/30 p-0">
                          <div className="p-4">
                            <UserExpandedDetails user={user} />
                          </div>
                        </TableCell>
                      </motion.tr>
                    )}
                  </AnimatePresence>
                </React.Fragment>
              ))}
            </>
          )}
        </TableBody>
      </Table>
    </div>
  )
}

function UserTableSkeleton(): JSX.Element {
  return (
    <div className="rounded-md border shadow-sm overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="w-[50px]">
              <Skeleton className="h-4 w-4" />
            </TableHead>
            <TableHead>User</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Last Active</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: 5 }).map((_, index) => (
            <TableRow key={index}>
              <TableCell className="p-4">
                <Skeleton className="h-4 w-4" />
              </TableCell>
              <TableCell className="p-4">
                <div className="flex items-center gap-3">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </div>
              </TableCell>
              <TableCell className="p-4">
                <Skeleton className="h-6 w-20" />
              </TableCell>
              <TableCell className="p-4">
                <Skeleton className="h-6 w-16" />
              </TableCell>
              <TableCell className="p-4">
                <Skeleton className="h-4 w-24" />
              </TableCell>
              <TableCell className="p-4 text-right">
                <Skeleton className="h-8 w-8 ml-auto" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

interface UserExpandedDetailsProps {
  user: User
}

function UserExpandedDetails({ user }: UserExpandedDetailsProps): JSX.Element {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="space-y-2">
        <h4 className="text-sm font-medium text-muted-foreground">Contact Information</h4>
        <div className="space-y-1">
          <p className="text-sm">
            <span className="font-medium">Email:</span> {user.email}
          </p>
          <p className="text-sm">
            <span className="font-medium">Phone:</span> {user.phone || "Not provided"}
          </p>
        </div>
      </div>
      <div className="space-y-2">
        <h4 className="text-sm font-medium text-muted-foreground">Account Details</h4>
        <div className="space-y-1">
          <p className="text-sm">
            <span className="font-medium">Role:</span> {user.role.replace("_", " ")}
          </p>
          <p className="text-sm">
            <span className="font-medium">Status:</span> {user.status}
          </p>
          <p className="text-sm">
            <span className="font-medium">Last Active:</span> {user.lastActive}
          </p>
        </div>
      </div>
      <div className="space-y-2">
        <h4 className="text-sm font-medium text-muted-foreground">Actions</h4>
        <div className="flex flex-wrap gap-2">
          <Button 
            size="sm" 
            variant="outline"
            onClick={() => router.visit(route('users.show', user.id))}
          >
            <Eye className="mr-2 h-4 w-4" /> View Profile
          </Button>
          <Button 
            size="sm" 
            variant="outline"
            onClick={() => router.visit(route('chat.show', user.id))}
          >
            <Mail className="mr-2 h-4 w-4" /> Send Message
          </Button>
        </div>
      </div>
    </div>
  )
}

