import React from "react"
import type { Laboratory } from "@/types/laboratory"
import { LabListItem } from "./lab-list-item"
import { LabExpandedDetails } from "./lab-expanded-details"
import { Skeleton } from "@/components/ui/skeleton"

interface LabTableProps {
  labs: Laboratory[]
  expandedLabs: number[]
  onToggleExpand: (labId: number) => void
  onEditLab: (lab: Laboratory) => void
  onDeleteLab: (lab: Laboratory) => void
  onViewLabDetails?: (lab: Laboratory) => void
  onManageLabTests?: (lab: Laboratory) => void
  onToggleLabStatus?: (lab: Laboratory) => void
  isLoading?: boolean
}

export function LabTable({ 
  labs, 
  expandedLabs, 
  onToggleExpand, 
  onEditLab, 
  onDeleteLab, 
  onViewLabDetails,
  onManageLabTests,
  onToggleLabStatus,
  isLoading = false 
}: LabTableProps) {
  // Loading skeleton
  if (isLoading) {
    return (
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b bg-muted/30">
              <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Laboratory</th>
              <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Location</th>
              <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Status</th>
              <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Tests</th>
              <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Last Updated</th>
              <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 5 }).map((_, index) => (
              <tr key={index} className="border-b">
                <td className="p-4">
                  <Skeleton className="h-6 w-32" />
                </td>
                <td className="p-4">
                  <Skeleton className="h-6 w-48" />
                </td>
                <td className="p-4">
                  <Skeleton className="h-6 w-20" />
                </td>
                <td className="p-4">
                  <Skeleton className="h-6 w-24" />
                </td>
                <td className="p-4">
                  <Skeleton className="h-6 w-32" />
                </td>
                <td className="p-4 text-right">
                  <Skeleton className="h-6 w-16 ml-auto" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b bg-muted/30">
            <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Laboratory</th>
            <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Location</th>
            <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Status</th>
            <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Tests</th>
            <th className="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Last Updated</th>
            <th className="h-12 px-4 text-right align-middle font-medium text-muted-foreground">Actions</th>
          </tr>
        </thead>
        <tbody>
          {labs.length === 0 ? (
            <tr>
              <td colSpan={6} className="h-24 text-center text-muted-foreground">
                No laboratories found. Try adjusting your search or filters.
              </td>
            </tr>
          ) : (
            labs.map((lab) => (
              <React.Fragment key={lab.id}>
                <LabListItem
                  lab={lab}
                  isExpanded={expandedLabs.includes(lab.id)}
                  onToggleExpand={onToggleExpand}
                  onEdit={() => onEditLab(lab)}
                  onDelete={() => onDeleteLab(lab)}
                  onViewDetails={onViewLabDetails ? () => onViewLabDetails(lab) : undefined}
                  onManageTests={onManageLabTests ? () => onManageLabTests(lab) : undefined}
                  onActivateDeactivate={onToggleLabStatus ? () => onToggleLabStatus(lab) : undefined}
                />
                {expandedLabs.includes(lab.id) && (
                  <tr className="bg-muted/20 border-b">
                    <td colSpan={6} className="p-4">
                      <LabExpandedDetails lab={lab} onEdit={() => onEditLab(lab)} />
                    </td>
                  </tr>
                )}
              </React.Fragment>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}

