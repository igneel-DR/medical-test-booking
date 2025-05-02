import { useState } from "react"
import { usePage, router } from "@inertiajs/react"
import { motion } from "framer-motion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { UserFormModal } from "@/components/pages/admin/users/user-form-modal"
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog"
import { toast } from "sonner"
import { ArrowLeft, Calendar, Mail, Phone, FileText, Trash, Edit, CheckCircle, XCircle } from "lucide-react"
import MainLayout from "@/layouts/main-layout"
import type { User, UserFormData } from "@/components/pages/admin/users/types"

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
}

interface PageData {
  user: User
  appointments?: Array<{
    id: number
    labName: string
    testName: string
    date: string
    status: string
  }>
}

export default function UserDetails() {
  const { user, appointments = [] } = usePage<any>().props as PageData
  
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  // Get role label with proper formatting
  const getRoleLabel = (role: string) => {
    switch (role) {
      case "admin":
        return "Administrator"
      case "laboratory":
        return "Laboratory Manager"
      default:
        return "Patient"
    }
  }

  // Get status badge color
  const getStatusColor = (status: string) => {
    return status === "active" 
      ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
      : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
  }

  // Get appointment status badge color
  const getAppointmentStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
      case "pending":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
      case "cancelled":
        return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
      case "completed":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400"
    }
  }

  // Handle editing a user
  const handleEditUser = (userData: UserFormData) => {
    setIsLoading(true)
    
    router.put(route('users.update', user.id), userData as any, {
      onSuccess: () => {
        setIsEditModalOpen(false)
        setIsLoading(false)
        toast.success("User updated successfully")
      },
      onError: (errors) => {
        setIsLoading(false)
        Object.values(errors).forEach(error => {
          toast.error(error)
        })
      }
    })
  }

  // Handle deleting a user
  const handleDeleteUser = () => {
    setIsLoading(true)
    
    router.delete(route('users.destroy', user.id), {
      onSuccess: () => {
        setIsDeleteDialogOpen(false)
        router.visit(route('users.index'))
        toast.success("User deleted successfully")
      },
      onError: () => {
        setIsLoading(false)
        setIsDeleteDialogOpen(false)
        toast.error("Failed to delete user")
      }
    })
  }

  return (
    <MainLayout>
      <motion.div 
        className="space-y-6" 
        initial="hidden"
        animate="show"
        variants={containerVariants}
      >
        {/* Back button & actions */}
        <motion.div variants={itemVariants} className="flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={() => router.visit(route('users.index'))}
            className="gap-1"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Users
          </Button>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setIsEditModalOpen(true)}
              className="gap-1"
            >
              <Edit className="h-4 w-4" /> Edit
            </Button>
            <Button
              variant="destructive"
              onClick={() => setIsDeleteDialogOpen(true)}
              className="gap-1"
            >
              <Trash className="h-4 w-4" /> Delete
            </Button>
          </div>
        </motion.div>

        {/* User profile card */}
        <motion.div variants={itemVariants}>
          <Card>
            <CardHeader className="pb-4">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div className="flex items-center gap-4">
                  <Avatar className="h-20 w-20 border">
                    <AvatarImage 
                      src={user.avatar || `/placeholder.svg?height=80&width=80&text=${user.name.charAt(0)}`} 
                      alt={user.name} 
                    />
                    <AvatarFallback className="text-2xl">{user.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className="text-2xl">{user.name}</CardTitle>
                    <CardDescription className="flex items-center gap-1 mt-1">
                      <Mail className="h-3.5 w-3.5" /> {user.email}
                    </CardDescription>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <Badge className="rounded-md">{getRoleLabel(user.role)}</Badge>
                      <Badge 
                        variant="outline" 
                        className={`rounded-md flex items-center gap-1 ${getStatusColor(user.status)}`}
                      >
                        {user.status === "active" ? (
                          <><CheckCircle className="h-3 w-3" /> Active</>
                        ) : (
                          <><XCircle className="h-3 w-3" /> Inactive</>
                        )}
                      </Badge>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-2 text-sm text-muted-foreground">
                  {user.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      <span>{user.phone}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <span>Last active: {user.lastActive || "Never"}</span>
                  </div>
                </div>
              </div>
            </CardHeader>
          </Card>
        </motion.div>

        {/* Tabs for different sections */}
        <motion.div variants={itemVariants}>
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid w-full grid-cols-2 md:w-auto md:inline-flex">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              {user.role === "client" && (
                <TabsTrigger value="appointments">Appointments</TabsTrigger>
              )}
            </TabsList>

            <TabsContent value="overview" className="mt-6 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>User Information</CardTitle>
                  <CardDescription>Basic user account information and details</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-semibold">User ID</h4>
                      <p className="text-sm text-muted-foreground">{user.id}</p>
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold">Name</h4>
                      <p className="text-sm text-muted-foreground">{user.name}</p>
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold">Email</h4>
                      <p className="text-sm text-muted-foreground">{user.email}</p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-semibold">Role</h4>
                      <p className="text-sm text-muted-foreground">{getRoleLabel(user.role)}</p>
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold">Status</h4>
                      <p className="text-sm text-muted-foreground capitalize">{user.status}</p>
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold">Phone</h4>
                      <p className="text-sm text-muted-foreground">{user.phone || "Not provided"}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {user.role === "client" && (
              <TabsContent value="appointments" className="mt-6 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Appointments</CardTitle>
                    <CardDescription>Recent appointments for this patient</CardDescription>
                  </CardHeader>
                  <CardContent>
                    {appointments.length > 0 ? (
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                          <thead>
                            <tr className="border-b">
                              <th className="px-4 py-3 text-left">ID</th>
                              <th className="px-4 py-3 text-left">Laboratory</th>
                              <th className="px-4 py-3 text-left">Test</th>
                              <th className="px-4 py-3 text-left">Date</th>
                              <th className="px-4 py-3 text-left">Status</th>
                            </tr>
                          </thead>
                          <tbody>
                            {appointments.map((appointment) => (
                              <tr 
                                key={appointment.id} 
                                className="border-b hover:bg-muted/50 transition-colors"
                              >
                                <td className="px-4 py-3">{appointment.id}</td>
                                <td className="px-4 py-3">{appointment.labName}</td>
                                <td className="px-4 py-3">{appointment.testName}</td>
                                <td className="px-4 py-3">{appointment.date}</td>
                                <td className="px-4 py-3">
                                  <Badge 
                                    variant="outline" 
                                    className={getAppointmentStatusColor(appointment.status)}
                                  >
                                    {appointment.status}
                                  </Badge>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-8 text-center text-muted-foreground">
                        <FileText className="h-12 w-12 mb-4 opacity-20" />
                        <h3 className="text-lg font-medium">No appointments found</h3>
                        <p className="max-w-md mt-1">
                          This user has not scheduled any appointments yet.
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            )}
          </Tabs>
        </motion.div>
      </motion.div>

      {/* Edit User Modal */}
      <UserFormModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSubmit={handleEditUser}
        title="Edit User"
        user={user}
        isLoading={isLoading}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDeleteUser}
        title="Delete User"
        description={`Are you sure you want to delete ${user.name}? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
      />
    </MainLayout>
  )
} 