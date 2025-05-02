import { UserManagement } from "@/components/pages/admin/users/user-management"
import MainLayout from "@/layouts/main-layout"

export default function ManageUsersPage() {
  return (
    <MainLayout>
      <UserManagement />
    </MainLayout>
  )
}

