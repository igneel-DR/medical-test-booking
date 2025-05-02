import { useState } from "react"
import { Link, router, usePage, Head } from "@inertiajs/react"
import { ArrowLeft, Edit, Trash2, CheckCircle, XCircle, ClockIcon, DollarSignIcon, InfoIcon, ListIcon, Users, Building, Calendar } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { toast } from "sonner"
import axios from "axios"
import TestFormModal from "@/components/pages/admin/tests/test-form-modal"
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog"
import MainLayout from "@/layouts/main-layout"
import { Test } from "@/components/pages/admin/tests/types"

interface PageProps {
  test: Test
  categories: any[]
  usageStats: {
    appointmentsCount: number
    activeLabsCount: number
    recentAppointments: Array<{
      id: number
      patientName: string
      labName: string
      date: string
      status: string
    }>
  }
}

export default function TestDetails() {
  // Get the data from Inertia props
  const { test, usageStats } = usePage<any>().props as PageProps

  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [activeTab, setActiveTab] = useState("details")

  // Handle edit success
  const handleEditSuccess = () => {
    setIsEditModalOpen(false)
    toast.success("Test updated successfully")
  }

  // Handle delete
  const handleDeleteTest = () => {
    setIsSubmitting(true)
    
    axios.delete(route('admin.tests.destroy', test.id))
      .then(() => {
        toast.success("Test deleted successfully")
        router.visit(route('admin.tests.index'))
      })
      .catch(() => {
        toast.error("Failed to delete test")
        setIsSubmitting(false)
        setIsDeleteModalOpen(false)
      })
  }

  // Handle status toggle
  const handleToggleStatus = () => {
    const newStatus = test.is_active ? 'inactive' : 'active'
    
    axios.patch(route('admin.tests.update-status', test.id), {
        status: test.is_active ? 'inactive' : 'active'
    })
      .then(() => {
        toast.success(`Test ${newStatus === 'active' ? 'activated' : 'deactivated'} successfully`)
        router.reload()
      })
      .catch((error) => {
        console.error('Status update error:', error)
        toast.error("Failed to update status")
      })
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price)
  }

  const getStatusBadge = (isActive: boolean) => {
    return isActive ? (
      <Badge className="bg-green-500 hover:bg-green-600">Active</Badge>
    ) : (
      <Badge variant="outline" className="text-gray-500 border-gray-300">Inactive</Badge>
    )
  }

  return (
    <MainLayout>
      <Head title={`Test: ${test.name}`} />
      <div className="container mx-auto py-6 space-y-6">
        {/* Header section with actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <Button 
                variant="ghost" 
                size="sm" 
                asChild
              >
                <Link href={route('admin.tests.index')}>
                  <ArrowLeft className="h-4 w-4 mr-1" />
                  Back
                </Link>
              </Button>
              <h1 className="text-2xl sm:text-3xl font-bold">{test.name}</h1>
              {getStatusBadge(test.is_active)}
            </div>
            <p className="text-muted-foreground">
              Manage this test and view its usage statistics
            </p>
          </div>
          <div className="flex flex-wrap gap-2 mt-2 sm:mt-0">
            <Button 
              variant="outline" 
              onClick={handleToggleStatus}
              disabled={isSubmitting}
            >
              {test.is_active ? (
                <>
                  <XCircle className="h-4 w-4 mr-2" />
                  Deactivate
                </>
              ) : (
                <>
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Activate
                </>
              )}
            </Button>
            <Button 
              variant="outline" 
              onClick={() => setIsEditModalOpen(true)}
              disabled={isSubmitting}
            >
              <Edit className="h-4 w-4 mr-2" />
              Edit
            </Button>
            <Button 
              variant="destructive" 
              onClick={() => setIsDeleteModalOpen(true)}
              disabled={isSubmitting}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Delete
            </Button>
          </div>
        </div>

        <Tabs defaultValue="details" value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="mb-4">
            <TabsTrigger value="details">
              <InfoIcon className="h-4 w-4 mr-2" />
              Details
            </TabsTrigger>
            <TabsTrigger value="usage">
              <ListIcon className="h-4 w-4 mr-2" />
              Usage
            </TabsTrigger>
          </TabsList>

          <TabsContent value="details" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Test Information</CardTitle>
                <CardDescription>Detailed information about this test</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-sm font-medium text-muted-foreground mb-1">Name</h3>
                      <p className="text-lg font-semibold">{test.name}</p>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-muted-foreground mb-1">Price</h3>
                      <div className="flex items-center">
                        <DollarSignIcon className="h-5 w-5 text-green-600 mr-2" />
                        <span className="text-lg font-semibold">{formatPrice(test.price)}</span>
                      </div>
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-muted-foreground mb-1">Status</h3>
                      <div className="flex items-center">
                        {test.is_active ? (
                          <>
                            <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
                            <span>Active</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-5 w-5 text-red-600 mr-2" />
                            <span>Inactive</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground mb-2">Description</h3>
                    <div className="p-4 bg-muted rounded-md">
                      <p className="whitespace-pre-wrap">{test.description || "No description provided."}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="text-sm text-muted-foreground">
                <div className="flex items-center justify-between w-full">
                  <span>Created: {new Date(test.created_at).toLocaleDateString()}</span>
                  <span>Last updated: {new Date(test.updated_at).toLocaleDateString()}</span>
                </div>
              </CardFooter>
            </Card>
          </TabsContent>

          <TabsContent value="usage" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader className="py-4">
                  <CardTitle className="flex items-center text-lg">
                    <Calendar className="h-5 w-5 mr-2 text-primary" />
                    Appointments
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-center">
                    <span className="text-3xl font-bold">{usageStats.appointmentsCount}</span>
                  </div>
                </CardContent>
                <CardFooter className="pt-0 text-xs text-muted-foreground">
                  Total appointments with this test
                </CardFooter>
              </Card>

              <Card>
                <CardHeader className="py-4">
                  <CardTitle className="flex items-center text-lg">
                    <Building className="h-5 w-5 mr-2 text-primary" />
                    Labs
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-center">
                    <span className="text-3xl font-bold">{usageStats.activeLabsCount}</span>
                  </div>
                </CardContent>
                <CardFooter className="pt-0 text-xs text-muted-foreground">
                  Active labs offering this test
                </CardFooter>
              </Card>

              <Card>
                <CardHeader className="py-4">
                  <CardTitle className="flex items-center text-lg">
                    <DollarSignIcon className="h-5 w-5 mr-2 text-primary" />
                    Revenue
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-center">
                    <span className="text-3xl font-bold">{formatPrice(test.price * usageStats.appointmentsCount)}</span>
                  </div>
                </CardContent>
                <CardFooter className="pt-0 text-xs text-muted-foreground">
                  Estimated total revenue
                </CardFooter>
              </Card>
            </div>

            {usageStats.recentAppointments.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Users className="h-5 w-5 mr-2" />
                    Recent Appointments
                  </CardTitle>
                  <CardDescription>Latest appointments for this test</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="divide-y">
                    {usageStats.recentAppointments.map((appointment) => (
                      <div key={appointment.id} className="py-3 flex justify-between items-center">
                        <div>
                          <p className="font-medium">{appointment.patientName}</p>
                          <p className="text-sm text-muted-foreground flex items-center">
                            <Building className="h-3 w-3 mr-1" />
                            {appointment.labName}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm">{appointment.date}</p>
                          <Badge variant="outline" className="mt-1">
                            {appointment.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
                <CardFooter>
                  <Button variant="outline" className="w-full" asChild>
                    <Link href={route('admin.tests.index')}>
                      Back to Tests List
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* Edit Modal */}
      <TestFormModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        test={test}
        onSuccess={handleEditSuccess}
      />

      {/* Delete Confirmation */}
      <ConfirmationDialog
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleDeleteTest}
        title="Delete Test"
        description={`Are you sure you want to delete "${test.name}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
      />
    </MainLayout>
  )
} 