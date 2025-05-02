import { JSX, Dispatch, SetStateAction, useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Filter, Search, CheckCircle, XCircle, Trash2, Download, Upload } from "lucide-react"
import { TestCategory } from "./types"

interface TestFiltersProps {
  searchTerm: string
  setSearchTerm: Dispatch<SetStateAction<string>>
  selectedCategory: string
  setSelectedCategory: Dispatch<SetStateAction<string>>
  selectedStatus: string
  setSelectedStatus: Dispatch<SetStateAction<string>>
  selectedTests: number[]
  handleStatusChange: (status: "active" | "inactive") => void
  setIsDeleteConfirmOpen: Dispatch<SetStateAction<boolean>>
  isLoading: boolean
  categories: TestCategory[]
}

export function TestFilters({
  searchTerm,
  setSearchTerm,
  selectedCategory,
  setSelectedCategory,
  selectedStatus,
  setSelectedStatus,
  selectedTests,
  handleStatusChange,
  setIsDeleteConfirmOpen,
  isLoading,
  categories,
}: TestFiltersProps): JSX.Element {
  const [debouncedTerm, setDebouncedTerm] = useState(searchTerm)
  
  // Debounce search input
  useEffect(() => {
    const timerId = setTimeout(() => {
      setSearchTerm(debouncedTerm)
    }, 500)
    
    return () => clearTimeout(timerId)
  }, [debouncedTerm, setSearchTerm])
  
  return (
    <div className="flex flex-col md:flex-row gap-4">
      <div className="flex-1">
        <div className="relative">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search tests..."
            className="pl-8"
            value={debouncedTerm}
            onChange={(e) => setDebouncedTerm(e.target.value)}
            disabled={isLoading}
          />
        </div>
      </div>
      
      <div className="flex flex-col md:flex-row gap-2">
        <div className="grid grid-cols-2 md:flex gap-2">
          <Select
            value={selectedCategory}
            onValueChange={setSelectedCategory}
            disabled={isLoading}
          >
            <SelectTrigger className="w-full md:w-[180px]">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4" />
                <span>Category</span>
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.name}>
                  {category.name} {category.count && `(${category.count})`}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select
            value={selectedStatus}
            onValueChange={setSelectedStatus}
            disabled={isLoading}
          >
            <SelectTrigger className="w-full md:w-[180px]">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4" />
                <span>Status</span>
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {selectedTests.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" disabled={isLoading}>
                Actions ({selectedTests.length})
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Bulk Actions</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem onClick={() => handleStatusChange("active")}>
                  <CheckCircle className="mr-2 h-4 w-4" /> Activate
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleStatusChange("inactive")}>
                  <XCircle className="mr-2 h-4 w-4" /> Deactivate
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setIsDeleteConfirmOpen(true)}>
                  <Trash2 className="mr-2 h-4 w-4" /> Delete
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        <div className="flex gap-2">
          <Button variant="outline" size="icon" disabled={isLoading}>
            <Download className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" disabled={isLoading}>
            <Upload className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  )
} 