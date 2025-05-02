import { UserManagement } from "@/components/pages/admin/users/user-management"
import { Toaster } from "@/components/ui/sonner"
import MainLayout from "@/layouts/main-layout"

export default function ManageUsersPage() {


  return(
    <>
      <MainLayout><UserManagement /></MainLayout>
      <Toaster position="top-right" />
    </>
  )
}

