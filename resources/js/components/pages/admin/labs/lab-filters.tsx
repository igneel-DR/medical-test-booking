import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, Filter, BarChart4, Users, Loader2 } from "lucide-react"

interface LabFiltersProps {
  searchTerm: string
  onSearchChange: (value: string) => void
  viewMode: "grid" | "list"
  onViewModeChange: (mode: "grid" | "list") => void
  isLoading?: boolean
}

export function LabFilters({
  searchTerm,
  onSearchChange,
  viewMode,
  onViewModeChange,
  isLoading = false,
}: LabFiltersProps) {
  return (
    <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
      <div className="relative flex-1 max-w-md">
        {isLoading ? (
          <Loader2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground animate-spin" />
        ) : (
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        )}
        <Input
          type="search"
          placeholder="Search laboratories..."
          className="pl-10 bg-white dark:bg-gray-950"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          disabled={isLoading}
        />
      </div>
      <div className="flex gap-2 w-full md:w-auto">
        <Button variant="outline" size="sm" className="flex-1 md:flex-none" disabled={isLoading}>
          <Filter className="mr-2 h-4 w-4" />
          Filters
        </Button>
        <div className="flex border rounded-md overflow-hidden">
          <Button
            variant={viewMode === "list" ? "default" : "ghost"}
            size="sm"
            className="rounded-none"
            onClick={() => onViewModeChange("list")}
            disabled={isLoading}
          >
            <BarChart4 className="h-4 w-4" />
          </Button>
          <Button
            variant={viewMode === "grid" ? "default" : "ghost"}
            size="sm"
            className="rounded-none"
            onClick={() => onViewModeChange("grid")}
            disabled={isLoading}
          >
            <Users className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}

