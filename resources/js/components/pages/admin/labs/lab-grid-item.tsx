import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { MapPin, MoreHorizontal, Eye, Edit, Settings, CheckCircle, XCircle, Trash2 } from "lucide-react"
import type { Laboratory } from "@/types/laboratory"

interface LabGridItemProps {
  lab: Laboratory
  onEdit: () => void
  onDelete: () => void
  onViewDetails?: () => void
  onManageTests?: () => void
  onActivateDeactivate?: () => void
}

export function LabGridItem({ 
  lab, 
  onEdit, 
  onDelete, 
  onViewDetails, 
  onManageTests, 
  onActivateDeactivate 
}: LabGridItemProps) {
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
    <Card className="overflow-hidden">
      <div className="relative h-32">
        <img src={lab.image || "/placeholder.svg"} alt={lab.name} className="w-full h-full object-cover" />
        <Badge className={`absolute top-2 right-2 ${getStatusColor(lab.status)} border-0`}>{lab.status}</Badge>
      </div>
      <CardContent className="p-4">
        <div className="space-y-4">
          <div>
            <h3 className="font-bold text-lg">{lab.name}</h3>
            <div className="flex items-center text-sm text-muted-foreground">
              <MapPin className="h-3 w-3 mr-1" />
              {lab.address}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Tests Available:</span>
              <span className="font-medium">
                {lab.testsAvailable} of {lab.totalTests}
              </span>
            </div>
            <Progress value={(lab.testsAvailable / lab.totalTests) * 100} className="h-2" />
          </div>

          <div className="flex flex-wrap gap-1">
            {lab.testCategories.split(',').slice(0, 3).map((category, index) => (
              <Badge
                key={index}
                variant="outline"
                className="bg-blue-50 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border-0"
              >
                {category}
              </Badge>
            ))}
            {lab.testCategories.split(',').length > 3 && (
              <Badge
                variant="outline"
                className="bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400 border-0"
              >
                +{lab.testCategories.split(',').length - 3} more
              </Badge>
            )}
          </div>

          <div className="flex justify-between">
            <Button size="sm" variant="outline" onClick={onViewDetails}>
              <Eye className="mr-2 h-4 w-4" /> Details
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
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
        </div>
      </CardContent>
    </Card>
  )
}

