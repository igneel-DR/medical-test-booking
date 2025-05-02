import { JSX, useState, type Dispatch, type SetStateAction } from "react"
import { motion } from "framer-motion"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Search, RefreshCw, CheckCircle, XCircle, Mail, Trash2, Loader2 } from "lucide-react"

interface UserFiltersProps {
  searchTerm: string
  setSearchTerm: Dispatch<SetStateAction<string>>
  selectedRole: string
  setSelectedRole: Dispatch<SetStateAction<string>>
  selectedStatus: string
  setSelectedStatus: Dispatch<SetStateAction<string>>
  selectedUsers: number[]
  handleStatusChange: (status: "active" | "inactive") => void
  setIsDeleteConfirmOpen: Dispatch<SetStateAction<boolean>>
  isLoading: boolean
}

export function UserFilters({
  searchTerm,
  setSearchTerm,
  selectedRole,
  setSelectedRole,
  selectedStatus,
  setSelectedStatus,
  selectedUsers,
  handleStatusChange,
  setIsDeleteConfirmOpen,
  isLoading,
}: UserFiltersProps): JSX.Element {
  const [isSearchFocused, setIsSearchFocused] = useState<boolean>(false)

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 p-6 rounded-lg border"
    >
      <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <motion.div
            animate={{
              scale: isSearchFocused ? 1.03 : 1,
              boxShadow: isSearchFocused ? "0 4px 20px rgba(0, 0, 0, 0.1)" : "0 0 0 rgba(0, 0, 0, 0)",
            }}
            transition={{ duration: 0.2 }}
            className="relative rounded-md"
          >
            <Search
              className={`absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 ${
                isSearchFocused ? "text-primary" : "text-muted-foreground"
              }`}
            />
            <Input
              type="search"
              placeholder="Search users by name or email..."
              className="pl-10 bg-white dark:bg-gray-950 transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              onBlur={() => setIsSearchFocused(false)}
            />
            {isLoading && searchTerm && (
              <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
            )}
          </motion.div>
        </div>

        <div className="flex gap-2 w-full md:w-auto">
          <Select value={selectedRole} onValueChange={setSelectedRole}>
            <SelectTrigger className="w-[180px] bg-white dark:bg-gray-950">
              <SelectValue placeholder="Filter by role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Roles</SelectItem>
              <SelectItem value="patient">Patients</SelectItem>
              <SelectItem value="doctor">Doctors</SelectItem>
              <SelectItem value="laboratory">Laboratories</SelectItem>
              <SelectItem value="medical_assistant">Medical Assistants</SelectItem>
            </SelectContent>
          </Select>

          <Select value={selectedStatus} onValueChange={setSelectedStatus}>
            <SelectTrigger className="w-[180px] bg-white dark:bg-gray-950">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                className="bg-white dark:bg-gray-950"
                disabled={selectedUsers.length === 0}
              >
                <RefreshCw className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Bulk Actions</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleStatusChange("active")}>
                <CheckCircle className="mr-2 h-4 w-4" /> Set Active
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleStatusChange("inactive")}>
                <XCircle className="mr-2 h-4 w-4" /> Set Inactive
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Mail className="mr-2 h-4 w-4" /> Send Email
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-red-600" onClick={() => setIsDeleteConfirmOpen(true)}>
                <Trash2 className="mr-2 h-4 w-4" /> Delete Selected
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </motion.div>
  )
}

