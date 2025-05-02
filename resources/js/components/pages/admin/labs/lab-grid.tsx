import type { Laboratory } from "@/types/laboratory"
import { LabGridItem } from "./lab-grid-item"
import { Skeleton } from "@/components/ui/skeleton"

interface LabGridProps {
  labs: Laboratory[]
  onEditLab: (lab: Laboratory) => void
  onDeleteLab: (lab: Laboratory) => void
  onViewLabDetails?: (lab: Laboratory) => void
  onManageLabTests?: (lab: Laboratory) => void
  onToggleLabStatus?: (lab: Laboratory) => void
  isLoading?: boolean
}

export function LabGrid({ 
  labs, 
  onEditLab, 
  onDeleteLab, 
  onViewLabDetails,
  onManageLabTests,
  onToggleLabStatus,
  isLoading = false 
}: LabGridProps) {
  // Loading skeleton
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="border rounded-lg overflow-hidden">
            <Skeleton className="h-32 w-full" />
            <div className="p-4 space-y-4">
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-2/3" />
              <div className="flex gap-2">
                <Skeleton className="h-8 w-20" />
                <Skeleton className="h-8 w-8 ml-auto" />
              </div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
      {labs.length === 0 ? (
        <div className="col-span-full h-24 flex items-center justify-center text-muted-foreground">
          No laboratories found. Try adjusting your search or filters.
        </div>
      ) : (
        labs.map((lab) => (
          <LabGridItem 
            key={lab.id} 
            lab={lab} 
            onEdit={() => onEditLab(lab)} 
            onDelete={() => onDeleteLab(lab)} 
            onViewDetails={onViewLabDetails ? () => onViewLabDetails(lab) : undefined}
            onManageTests={onManageLabTests ? () => onManageLabTests(lab) : undefined}
            onActivateDeactivate={onToggleLabStatus ? () => onToggleLabStatus(lab) : undefined}
          />
        ))
      )}
    </div>
  )
}

