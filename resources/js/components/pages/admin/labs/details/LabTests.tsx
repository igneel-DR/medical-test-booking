import { Button } from "@/components/ui/button"
import { Beaker } from "lucide-react"

export const LabTests = () => {
  return (
    <div className="text-center p-8">
      <Beaker className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
      <h3 className="text-lg font-medium">Test Management</h3>
      <p className="text-muted-foreground mb-4">
        This section will allow you to manage the tests offered by this laboratory.
      </p>
      <Button>Manage Test Offerings</Button>
    </div>
  )
}