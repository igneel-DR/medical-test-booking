import { Button } from "@/components/ui/button"

interface AppointmentsPaginationProps {
  pagination: {
    current_page: number
    last_page: number
    from: number
    to: number
    total: number
  }
  isLoading: boolean
  onPageChange: (page: number) => void
}

export const AppointmentsPagination = ({
  pagination,
  isLoading,
  onPageChange
}: AppointmentsPaginationProps) => {
  if (!pagination || pagination.last_page <= 1) return null

  return (
    <div className="flex items-center justify-between">
      <div className="text-sm text-muted-foreground">
        Showing {pagination.from} to {pagination.to} of {pagination.total} appointments
      </div>
      <div className="flex gap-1">
        <Button
          variant="outline"
          size="sm"
          disabled={pagination.current_page === 1 || isLoading}
          onClick={() => onPageChange(pagination.current_page - 1)}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={pagination.current_page === pagination.last_page || isLoading}
          onClick={() => onPageChange(pagination.current_page + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  )
}