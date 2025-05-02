import { useState, useEffect, JSX } from "react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import { UserMetrics } from "./user-metrics"
import { UserFilters } from "./user-filters"
import { UserTable } from "./user-table"
import { UserFormModal } from "./user-form-modal"
import { UserRoleDistribution } from "./user-role-distribution"
import { UserActivityChart } from "./user-activity-chart"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { UserPlus, Download, Upload } from "lucide-react"
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog"
import { PaginationWithInfo } from "@/components/ui/pagination-with-info"
import type { User, UserFormData } from "./types"

// Mock data - in a real app, this would come from your Laravel backend via Inertia
import { users as mockUsers } from "./mock-data"

export function UserManagement(): JSX.Element {
  const [users, setUsers] = useState<User[]>(mockUsers)
  const [filteredUsers, setFilteredUsers] = useState<User[]>(mockUsers)
  const [searchTerm, setSearchTerm] = useState<string>("")
  const [selectedRole, setSelectedRole] = useState<string>("all")
  const [selectedStatus, setSelectedStatus] = useState<string>("all")
  const [viewMode, setViewMode] = useState<string>("table")
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState<boolean>(false)
  const [isEditUserModalOpen, setIsEditUserModalOpen] = useState<boolean>(false)
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [selectedUsers, setSelectedUsers] = useState<number[]>([])
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState<boolean>(false)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [currentPage, setCurrentPage] = useState<number>(1)
  const [itemsPerPage, setItemsPerPage] = useState<number>(10)

  // Filter users based on search term, role, and status
  useEffect(() => {
    setIsLoading(true)

    // Simulate API call delay
    const timer = setTimeout(() => {
      let result = [...users]

      if (searchTerm) {
        result = result.filter(
          (user) =>
            user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.email.toLowerCase().includes(searchTerm.toLowerCase()),
        )
      }

      if (selectedRole !== "all") {
        result = result.filter((user) => user.role === selectedRole)
      }

      if (selectedStatus !== "all") {
        result = result.filter((user) => user.status === selectedStatus)
      }

      setFilteredUsers(result)
      setIsLoading(false)
    }, 300)

    return () => clearTimeout(timer)
  }, [searchTerm, selectedRole, selectedStatus, users])

  // Pagination logic
  const paginatedUsers = filteredUsers.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)

  // Handle adding a new user
  const handleAddUser = (userData: UserFormData): void => {
    // In a real app, you would use Inertia.post to send to Laravel
    // Inertia.post(route('users.store'), userData)

    setIsLoading(true)

    // Simulate API call
    setTimeout(() => {
      const newUser: User = {
        id: users.length + 1,
        name: userData.name,
        email: userData.email,
        role: userData.role,
        status: userData.status,
        phone: userData.phone,
        lastActive: "Just now",
        avatar: "/placeholder.svg?height=40&width=40",
      }

      setUsers([newUser, ...users])
      setIsLoading(false)
      setIsAddUserModalOpen(false)

      toast.success("User added successfully", {
        description: `${userData.name} has been added to the system.`,
      })
    }, 600)
  }

  // Handle editing a user
  const handleEditUser = (userData: UserFormData): void => {
    // In a real app: Inertia.put(route('users.update', userData.id), userData)

    setIsLoading(true)

    // Simulate API call
    setTimeout(() => {
      const updatedUsers = users.map((user) => (user.id === userData.id ? { ...user, ...userData } : user))

      setUsers(updatedUsers as User[])
      setIsLoading(false)
      setIsEditUserModalOpen(false)

      toast.success("User updated successfully", {
        description: `${userData.name}'s information has been updated.`,
      })
    }, 600)
  }

  // Handle deleting users
  const handleDeleteUsers = (): void => {
    // In a real app: Inertia.delete(route('users.destroy'), { ids: selectedUsers })

    setIsLoading(true)

    // Simulate API call
    setTimeout(() => {
      const updatedUsers = users.filter((user) => !selectedUsers.includes(user.id))
      setUsers(updatedUsers)
      setSelectedUsers([])
      setIsLoading(false)
      setIsDeleteConfirmOpen(false)

      toast.success("Users deleted successfully", {
        description: `${selectedUsers.length} user(s) have been removed from the system.`,
      })
    }, 600)
  }

  // Handle bulk status change
  const handleStatusChange = (status: "active" | "inactive"): void => {
    // In a real app: Inertia.put(route('users.bulk-update'), { ids: selectedUsers, status })

    setIsLoading(true)

    // Simulate API call
    setTimeout(() => {
      const updatedUsers = users.map((user) => (selectedUsers.includes(user.id) ? { ...user, status } : user))

      setUsers(updatedUsers)
      setIsLoading(false)

      toast.success("Users updated successfully", {
        description: `${selectedUsers.length} user(s) have been updated to ${status}.`,
      })
    }, 600)
  }

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Manage Users</h1>
            <p className="text-muted-foreground">View, add, edit, or remove users from the system</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm">
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
            <Button variant="outline" size="sm">
              <Upload className="mr-2 h-4 w-4" />
              Import
            </Button>
            <Button size="sm" onClick={() => setIsAddUserModalOpen(true)}>
              <UserPlus className="mr-2 h-4 w-4" />
              Add User
            </Button>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.1 }}
        className="grid gap-6 md:grid-cols-2 lg:grid-cols-4"
      >
        <UserMetrics users={users} />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.2 }}
        className="grid gap-6 md:grid-cols-2"
      >
        <UserRoleDistribution users={users} />
        <UserActivityChart users={users} />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.3 }}
      >
        <Tabs defaultValue="all-users" className="w-full">
          <TabsList className="grid w-full grid-cols-3 md:w-auto md:inline-flex">
            <TabsTrigger value="all-users">All Users</TabsTrigger>
            <TabsTrigger value="active-users">Active Users</TabsTrigger>
            <TabsTrigger value="inactive-users">Inactive Users</TabsTrigger>
          </TabsList>

          <TabsContent value="all-users" className="mt-6">
            <UserFilters
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              selectedRole={selectedRole}
              setSelectedRole={setSelectedRole}
              selectedStatus={selectedStatus}
              setSelectedStatus={setSelectedStatus}
              selectedUsers={selectedUsers}
              handleStatusChange={handleStatusChange}
              setIsDeleteConfirmOpen={setIsDeleteConfirmOpen}
              isLoading={isLoading}
            />

            <div className="mt-6">
              <UserTable
                users={paginatedUsers}
                isLoading={isLoading}
                selectedUsers={selectedUsers}
                setSelectedUsers={setSelectedUsers}
                setCurrentUser={setCurrentUser}
                setIsEditUserModalOpen={setIsEditUserModalOpen}
                setIsDeleteConfirmOpen={setIsDeleteConfirmOpen}
              />

              <div className="mt-4">
                <PaginationWithInfo
                    currentPage={currentPage}
                    lastPage={1}
                    total={2}
                    from={3}
                    to={4}
                    itemsName="users"
                    visibleItems={filteredUsers.length}
                    preserveState={true}
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="active-users" className="mt-6">
            <UserFilters
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              selectedRole={selectedRole}
              setSelectedRole={setSelectedRole}
              selectedStatus="active"
              setSelectedStatus={setSelectedStatus}
              selectedUsers={selectedUsers}
              handleStatusChange={handleStatusChange}
              setIsDeleteConfirmOpen={setIsDeleteConfirmOpen}
              isLoading={isLoading}
            />

            <div className="mt-6">
              <UserTable
                users={paginatedUsers.filter((user) => user.status === "active")}
                isLoading={isLoading}
                selectedUsers={selectedUsers}
                setSelectedUsers={setSelectedUsers}
                setCurrentUser={setCurrentUser}
                setIsEditUserModalOpen={setIsEditUserModalOpen}
                setIsDeleteConfirmOpen={setIsDeleteConfirmOpen}
              />

              {/* <div className="mt-4">
                <PaginationWithInfo
                  currentPage={currentPage}
                  totalItems={filteredUsers.filter((user) => user.status === "active").length}
                  pageSize={itemsPerPage}
                  onPageChange={setCurrentPage}
                  showingText="active users"
                />
              </div> */}
            </div>
          </TabsContent>

          <TabsContent value="inactive-users" className="mt-6">
            <UserFilters
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              selectedRole={selectedRole}
              setSelectedRole={setSelectedRole}
              selectedStatus="inactive"
              setSelectedStatus={setSelectedStatus}
              selectedUsers={selectedUsers}
              handleStatusChange={handleStatusChange}
              setIsDeleteConfirmOpen={setIsDeleteConfirmOpen}
              isLoading={isLoading}
            />

            <div className="mt-6">
              <UserTable
                users={paginatedUsers.filter((user) => user.status === "inactive")}
                isLoading={isLoading}
                selectedUsers={selectedUsers}
                setSelectedUsers={setSelectedUsers}
                setCurrentUser={setCurrentUser}
                setIsEditUserModalOpen={setIsEditUserModalOpen}
                setIsDeleteConfirmOpen={setIsDeleteConfirmOpen}
              />

              {/* <div className="mt-4">
                <PaginationWithInfo
                  currentPage={currentPage}
                  totalItems={filteredUsers.filter((user) => user.status === "inactive").length}
                  pageSize={itemsPerPage}
                  onPageChange={setCurrentPage}
                  showingText="inactive users"
                />
              </div> */}
            </div>
          </TabsContent>
        </Tabs>
      </motion.div>

      {/* Add User Modal */}
      <UserFormModal
        isOpen={isAddUserModalOpen}
        onClose={() => setIsAddUserModalOpen(false)}
        onSubmit={handleAddUser}
        title="Add New User"
        isLoading={isLoading}
      />

      {/* Edit User Modal */}
      {currentUser && (
        <UserFormModal
          isOpen={isEditUserModalOpen}
          onClose={() => setIsEditUserModalOpen(false)}
          onSubmit={handleEditUser}
          title="Edit User"
          user={currentUser}
          isLoading={isLoading}
        />
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={isDeleteConfirmOpen}
        onClose={() => setIsDeleteConfirmOpen(false)}
        onConfirm={handleDeleteUsers}
        title="Delete Users"
        description={`Are you sure you want to delete ${selectedUsers.length} user(s)? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
      />
    </div>
  )
}

