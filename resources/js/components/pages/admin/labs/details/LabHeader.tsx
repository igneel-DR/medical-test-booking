import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Edit } from "lucide-react"
import { router } from "@inertiajs/react"

interface LabHeaderProps {
  laboratory: {
    name: string
    status: string
  }
  onEdit: () => void
}

export const LabHeader = ({ laboratory, onEdit }: LabHeaderProps) => {
  const handleBackToList = () => {
    router.visit(route('labs.index'))
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
      case "inactive":
        return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400"
    }
  }

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" onClick={handleBackToList}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Labs
        </Button>
        <h1 className="text-3xl font-bold tracking-tight">{laboratory.name}</h1>
        <Badge className={`${getStatusColor(laboratory.status)} border-0`}>
          {laboratory.status}
        </Badge>
      </div>
      <Button onClick={onEdit}>
        <Edit className="h-4 w-4 mr-2" />
        Edit Laboratory
      </Button>
    </div>
  )
}