import { Button } from "@/components/ui/button"
import { Users } from "lucide-react"

export const LabStaff = () => {
  return (
    <div className="text-center p-8">
      <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
      <h3 className="text-lg font-medium">Staff Management</h3>
      <p className="text-muted-foreground mb-4">
        View and manage staff members for this laboratory.
      </p>
      <Button>Manage Staff</Button>
    </div>
  )
}