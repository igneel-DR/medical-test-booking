import { useCallback } from "react"
import { router } from "@inertiajs/react"
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"

interface PaginationWithInfoProps {
  currentPage: number
  lastPage: number
  total: number
  from: number
  to: number
  onPageChange?: (page: number) => void
  preserveScroll?: boolean
  preserveState?: boolean
  showInfo?: boolean
  itemsName?: string
  visibleItems?: number
}

export function PaginationWithInfo({
  currentPage,
  lastPage,
  total,
  from,
  to,
  onPageChange,
  preserveScroll = true,
  preserveState = true,
  showInfo = true,
  itemsName = "items",
  visibleItems
}: PaginationWithInfoProps) {
  const handlePageChange = useCallback((page: number) => {
    if (onPageChange) {
      onPageChange(page)
    } else {
      // Navigate to the specified page without adding any filter parameters
      router.visit(`${window.location.pathname}?page=${page}`, {
        preserveScroll,
        preserveState,
      })
    }
  }, [onPageChange, preserveScroll, preserveState])

  // Don't render pagination if there's only one page or no items
  if (lastPage <= 1 || total === 0) {
    return showInfo ? (
      <div className="flex items-center justify-between px-4 py-4">
        <div className="text-sm text-muted-foreground">
          {total > 0 
            ? `Showing all ${total} ${itemsName}`
            : `No ${itemsName} found`
          }
        </div>
      </div>
    ) : null
  }

  // Calculate which page numbers to show
  const renderPageNumbers = () => {
    const items = []
    const maxVisiblePages = 5 // Adjust based on your design
    
    // Always show first page
    if (currentPage > 1) {
      items.push(
        <PaginationItem key={1}>
          <PaginationLink 
            onClick={() => handlePageChange(1)}
            isActive={currentPage === 1}
          >
            1
          </PaginationLink>
        </PaginationItem>
      )
    }
    
    // Show ellipsis if needed
    if (currentPage > 3) {
      items.push(
        <PaginationItem key="start-ellipsis">
          <PaginationEllipsis />
        </PaginationItem>
      )
    }
    
    // Calculate range of pages to show
    let startPage = Math.max(currentPage - 1, 1)
    let endPage = Math.min(currentPage + 1, lastPage)
    
    // Adjust if at the beginning or end
    if (currentPage <= 2) {
      endPage = Math.min(maxVisiblePages - 1, lastPage)
    } else if (currentPage >= lastPage - 1) {
      startPage = Math.max(lastPage - maxVisiblePages + 2, 1)
    }
    
    // Ensure we don't show first or last page twice
    if (startPage === 1) startPage = 2
    if (endPage === lastPage) endPage = lastPage - 1
    
    // Add the page numbers
    for (let i = startPage; i <= endPage; i++) {
      items.push(
        <PaginationItem key={i}>
          <PaginationLink 
            onClick={() => handlePageChange(i)}
            isActive={currentPage === i}
          >
            {i}
          </PaginationLink>
        </PaginationItem>
      )
    }
    
    // Show ellipsis if needed
    if (currentPage < lastPage - 2) {
      items.push(
        <PaginationItem key="end-ellipsis">
          <PaginationEllipsis />
        </PaginationItem>
      )
    }
    
    // Always show last page
    if (currentPage < lastPage) {
      items.push(
        <PaginationItem key={lastPage}>
          <PaginationLink 
            onClick={() => handlePageChange(lastPage)}
            isActive={currentPage === lastPage}
          >
            {lastPage}
          </PaginationLink>
        </PaginationItem>
      )
    }
    
    return items
  }

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between px-4 py-4 gap-4">
      {showInfo && (
        <div className="text-sm text-muted-foreground order-2 sm:order-1">
          {visibleItems !== undefined ? (
            <>Showing <strong>{visibleItems}</strong> of <strong>{total}</strong> {itemsName}</>
          ) : (
            <>Showing <strong>{from}</strong> to <strong>{to}</strong> of <strong>{total}</strong> {itemsName}</>
          )}
        </div>
      )}
      <Pagination className="order-1 sm:order-2">
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious 
              onClick={() => currentPage > 1 && handlePageChange(currentPage - 1)}
              className={currentPage <= 1 ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
              aria-disabled={currentPage <= 1}
            />
          </PaginationItem>
          
          {renderPageNumbers()}
          
          <PaginationItem>
            <PaginationNext 
              onClick={() => currentPage < lastPage && handlePageChange(currentPage + 1)}
              className={currentPage >= lastPage ? 'pointer-events-none opacity-50' : 'cursor-pointer'}
              aria-disabled={currentPage >= lastPage}
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  )
}
