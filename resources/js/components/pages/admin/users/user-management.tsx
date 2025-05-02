import { useState, useEffect, JSX } from "react"
import { motion } from "framer-motion"
import { toast } from "sonner"
import { router, usePage } from "@inertiajs/react"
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

// Interface for the data received from the backend
interface PageData {
  users: {
    data: User[]
    current_page: number
    last_page: number
    from: number
    to: number
    total: number
  }
  filters: {
    search: string
    role: string
    status: string
  }
  overview: {
    totalUsers: number
    activeUsers: number
    inactiveUsers: number
    patientUsers: number
    labUsers: number
    adminUsers: number
    recentlyAddedUsers: number
    userGrowth: number
    mostActiveUsers: User[]
    userActivity: Array<{ month: string; count: number }>
    roleDistribution: Array<{ name: string; value: number }>
  }
}

export function UserManagement(): JSX.Element {
  // Use any to suppress TypeScript errors for now - this is safe because we know the structure
  const pageProps = usePage<any>().props as PageData;
  
  // Ensure we have proper defaults for all props
  const userData = pageProps.users || { 
    data: [], 
    current_page: 1, 
    last_page: 1, 
    from: 0, 
    to: 0, 
    total: 0 
  };
  
  // Ensure filters has default values if it's undefined
  const filters = pageProps.filters || { 
    search: "", 
    role: "all", 
    status: "all" 
  };
  
  const overview = pageProps.overview || {
    totalUsers: 0,
    activeUsers: 0,
    inactiveUsers: 0,
    patientUsers: 0,
    labUsers: 0,
    adminUsers: 0,
    recentlyAddedUsers: 0,
    userGrowth: 0,
    mostActiveUsers: [],
    userActivity: [],
    roleDistribution: []
  };

  const { 
    data: users = [], 
    current_page = 1, 
    last_page = 1, 
    from = 0, 
    to = 0, 
    total = 0 
  } = userData;

  
  const [searchTerm, setSearchTerm] = useState<string>(filters.search || "");
  const [selectedRole, setSelectedRole] = useState<string>(filters.role || "all");
  const [selectedStatus, setSelectedStatus] = useState<string>(filters.status || "all");
  const [viewMode, setViewMode] = useState<string>("table");
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState<boolean>(false);
  const [isEditUserModalOpen, setIsEditUserModalOpen] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [selectedUsers, setSelectedUsers] = useState<number[]>([]);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  
  // Handle state changes and apply filters
  useEffect(() => {
    const currentSearchTerm = filters?.search ?? "";
    const currentRole = filters?.role ?? "all";
    const currentStatus = filters?.status ?? "all";
    
    if (searchTerm !== currentSearchTerm || 
        selectedRole !== currentRole || 
        selectedStatus !== currentStatus) {
      setIsLoading(true);
      
      const timer = setTimeout(() => {
        applyFilters();
        setIsLoading(false);
      }, 500);
      
      return () => clearTimeout(timer);
    }
  }, [searchTerm, selectedRole, selectedStatus]);
  
  // Apply filters by navigating to the filtered URL
  const applyFilters = () => {
    router.get(
      route('users.index'),
      { 
        search: searchTerm, 
        role: selectedRole, 
        status: selectedStatus 
      },
      { 
        preserveState: true, 
        replace: true 
      }
    );
  };

  // Handle adding a new user
  const handleAddUser = (userData: UserFormData): void => {
    setIsLoading(true);
    
    router.post(route('users.store'), userData as any, {
      onSuccess: () => {
        setIsAddUserModalOpen(false);
        setIsLoading(false);
        toast.success("User added successfully", {
          description: `${userData.name} has been added to the system.`,
        });
      },
      onError: (errors) => {
        setIsLoading(false);
        Object.values(errors).forEach((error) => {
          toast.error(error);
        });
      }
    });
  };

  // Handle editing a user
  const handleEditUser = (userData: UserFormData): void => {
    if (!userData.id) return;
    
    setIsLoading(true);
    
    router.put(route('users.update', userData.id), userData as any, {
      onSuccess: () => {
        setIsEditUserModalOpen(false);
        setIsLoading(false);
        toast.success("User updated successfully", {
          description: `${userData.name}'s information has been updated.`,
        });
      },
      onError: (errors) => {
        setIsLoading(false);
        Object.values(errors).forEach((error) => {
          toast.error(error);
        });
      }
    });
  };

  // Handle deleting users
  const handleDeleteUsers = (): void => {
    setIsLoading(true);
    
    // Different handling for single vs multiple users
    if (selectedUsers.length === 1) {
      router.delete(route('users.destroy', selectedUsers[0]), {
        onSuccess: () => {
          setIsDeleteConfirmOpen(false);
          setSelectedUsers([]);
          setIsLoading(false);
          toast.success("User deleted successfully");
        },
        onError: () => {
          setIsLoading(false);
          toast.error("Failed to delete user");
        }
      });
    } else {
      router.delete(route('users.destroy', { ids: selectedUsers }), {
        onSuccess: () => {
          setIsDeleteConfirmOpen(false);
          setSelectedUsers([]);
          setIsLoading(false);
          toast.success(`${selectedUsers.length} users deleted successfully`);
        },
        onError: () => {
          setIsLoading(false);
          toast.error("Failed to delete users");
        }
      });
    }
  };

  // Handle bulk status change
  const handleStatusChange = (status: "active" | "inactive"): void => {
    setIsLoading(true);
    
    router.put(route('users.bulk-update'), { 
      ids: selectedUsers, 
      status 
    }, {
      onSuccess: () => {
        setIsLoading(false);
        setSelectedUsers([]);
        toast.success("Users updated successfully", {
          description: `${selectedUsers.length} user(s) have been updated to ${status}.`,
        });
      },
      onError: () => {
        setIsLoading(false);
        toast.error("Failed to update users");
      }
    });
  };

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
        <UserMetrics 
          totalUsers={overview?.totalUsers || 0}
          activeUsers={overview?.activeUsers || 0}
          inactiveUsers={overview?.inactiveUsers || 0}
          recentUsers={overview?.recentlyAddedUsers || 0}
          userGrowth={overview?.userGrowth || 0}
        />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.2 }}
        className="grid gap-6 md:grid-cols-2"
      >
        <UserRoleDistribution data={overview?.roleDistribution || []} />
        <UserActivityChart data={overview?.userActivity || []} />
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
                users={users}
                isLoading={isLoading}
                selectedUsers={selectedUsers}
                setSelectedUsers={setSelectedUsers}
                setCurrentUser={setCurrentUser}
                setIsEditUserModalOpen={setIsEditUserModalOpen}
                setIsDeleteConfirmOpen={setIsDeleteConfirmOpen}
              />

              <div className="mt-4">
                <PaginationWithInfo
                  currentPage={current_page}
                  lastPage={last_page}
                  total={total}
                  from={from}
                  to={to}
                  itemsName="users"
                  visibleItems={users.length}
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
                users={users.filter(user => user.status === "active")}
                isLoading={isLoading}
                selectedUsers={selectedUsers}
                setSelectedUsers={setSelectedUsers}
                setCurrentUser={setCurrentUser}
                setIsEditUserModalOpen={setIsEditUserModalOpen}
                setIsDeleteConfirmOpen={setIsDeleteConfirmOpen}
              />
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
                users={users.filter(user => user.status === "inactive")}
                isLoading={isLoading}
                selectedUsers={selectedUsers}
                setSelectedUsers={setSelectedUsers}
                setCurrentUser={setCurrentUser}
                setIsEditUserModalOpen={setIsEditUserModalOpen}
                setIsDeleteConfirmOpen={setIsDeleteConfirmOpen}
              />
            </div>
          </TabsContent>
        </Tabs>
      </motion.div>

      {/* Add User Modal */}
      <UserFormModal
        isOpen={isAddUserModalOpen}
        onClose={() => setIsAddUserModalOpen(false)}
        onSubmit={handleAddUser}
        title="Add User"
        user={null}
      />

      {/* Edit User Modal */}
      <UserFormModal
        isOpen={isEditUserModalOpen}
        onClose={() => setIsEditUserModalOpen(false)}
        onSubmit={handleEditUser}
        title="Edit User"
        user={currentUser}
      />

      {/* Delete Confirmation */}
      <ConfirmationDialog
        isOpen={isDeleteConfirmOpen}
        onClose={() => setIsDeleteConfirmOpen(false)}
        onConfirm={handleDeleteUsers}
        title="Delete User"
        description={`Are you sure you want to delete ${selectedUsers.length === 1 ? "this user" : `these ${selectedUsers.length} users`}? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
      />
    </div>
  )
}

