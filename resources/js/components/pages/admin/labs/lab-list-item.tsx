import type { Laboratory } from "@/types/laboratory"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  MapPin,
  MoreHorizontal,
  ChevronUp,
  ChevronDown,
  Eye,
  Edit,
  Settings,
  CheckCircle,
  XCircle,
  Trash2,
} from "lucide-react"

interface LabListItemProps {
  lab: Laboratory
  isExpanded: boolean
  onToggleExpand: (labId: number) => void
  onEdit: () => void
  onDelete: () => void
  onViewDetails?: () => void
  onManageTests?: () => void
  onActivateDeactivate?: () => void
}

export function LabListItem({ 
  lab, 
  isExpanded, 
  onToggleExpand, 
  onEdit, 
  onDelete,
  onViewDetails, 
  onManageTests, 
  onActivateDeactivate 
}: LabListItemProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
      case "inactive":
        return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
      case "pending":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400"
    }
  }

  return (
    <tr className={`border-b hover:bg-muted/50 transition-colors ${isExpanded ? "bg-muted/30" : ""}`}>
      <td className="p-4">
        <div className="font-medium">{lab.name}</div>
      </td>
      <td className="p-4">
        <div className="flex items-center">
          <MapPin className="h-4 w-4 mr-2 text-muted-foreground" />
          <span className="text-sm">{lab.address}</span>
        </div>
      </td>
      <td className="p-4">
        <Badge variant="outline" className={`${getStatusColor(lab.status)} border-0`}>
          {lab.status}
        </Badge>
      </td>
      <td className="p-4">
        <div className="flex flex-col gap-1">
          <div className="text-sm">
            {lab.testsAvailable} of {lab.totalTests} available
          </div>
          <Progress value={(lab.testsAvailable / lab.totalTests) * 100} className="h-2" />
        </div>
      </td>
      <td className="p-4 text-sm text-muted-foreground">{lab.lastUpdated}</td>
      <td className="p-4 text-right">
        <div className="flex justify-end gap-1">
          <Button variant="ghost" size="sm" onClick={() => onToggleExpand(lab.id)}>
            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm">
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onViewDetails}>
                <Eye className="mr-2 h-4 w-4" /> View Details
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onEdit}>
                <Edit className="mr-2 h-4 w-4" /> Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onManageTests}>
                <Settings className="mr-2 h-4 w-4" /> Manage Tests
              </DropdownMenuItem>
              {lab.status === "active" ? (
                <DropdownMenuItem onClick={onActivateDeactivate}>
                  <XCircle className="mr-2 h-4 w-4" /> Deactivate
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem onClick={onActivateDeactivate}>
                  <CheckCircle className="mr-2 h-4 w-4" /> Activate
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-red-600" onClick={onDelete}>
                <Trash2 className="mr-2 h-4 w-4" /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </td>
    </tr>
  )
}

