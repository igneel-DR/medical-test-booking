import { JSX, useState, type Dispatch, type SetStateAction } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { MoreHorizontal, Edit, Trash2, Eye, CheckCircle, XCircle } from "lucide-react"
import type { Test } from "./types"
import React from "react"
import { router } from "@inertiajs/react"
import { toast } from "sonner"

interface TestTableProps {
  tests: Test[]
  isLoading: boolean
  selectedTests: number[]
  setSelectedTests: Dispatch<SetStateAction<number[]>>
  setCurrentTest: Dispatch<SetStateAction<Test | null>>
  setIsEditTestModalOpen: Dispatch<SetStateAction<boolean>>
  setIsDeleteConfirmOpen: Dispatch<SetStateAction<boolean>>
}

export function TestTable({
  tests,
  isLoading,
  selectedTests,
  setSelectedTests,
  setCurrentTest,
  setIsEditTestModalOpen,
  setIsDeleteConfirmOpen,
}: TestTableProps): JSX.Element {
  const [expandedTest, setExpandedTest] = useState<number | null>(null)

  const toggleTestSelection = (testId: number): void => {
    if (selectedTests.includes(testId)) {
      setSelectedTests(selectedTests.filter((id) => id !== testId))
    } else {
      setSelectedTests([...selectedTests, testId])
    }
  }

  const toggleAllTests = (): void => {
    if (selectedTests.length === tests.length) {
      setSelectedTests([])
    } else {
      setSelectedTests(tests.map((test) => test.id))
    }
  }

  const handleEditTest = (test: Test): void => {
    setCurrentTest(test)
    setIsEditTestModalOpen(true)
  }

  const handleDeleteTest = (testId: number): void => {
    setSelectedTests([testId])
    setIsDeleteConfirmOpen(true)
  }

  const handleToggleStatus = (test: Test): void => {
    const newStatus = test.status === "active" ? "inactive" : "active"
    
    router.patch(route('admin.tests.update-status', test.id), { 
      status: newStatus 
    }, {
      onSuccess: () => {
        toast.success(`Test status updated to ${newStatus}`)
      },
      onError: (errors) => {
        console.error('Update errors:', errors)
        toast.error("Failed to update test status: " + Object.values(errors).join(', '))
      }
    })
  }

  const formatPrice = (price: number): string => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(price)
  }

  const getStatusColor = (status: Test["status"]): string => {
    return status === "active"
      ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
      : "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
  }

  if (isLoading) {
    return <TestTableSkeleton />
  }

  return (
    <div className="rounded-md border shadow-sm overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="w-[50px]">
              <input
                type="checkbox"
                className="rounded border-gray-300"
                onChange={toggleAllTests}
                checked={selectedTests.length === tests.length && tests.length > 0}
                disabled={tests.length === 0}
              />
            </TableHead>
            <TableHead>Test Name</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Price</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tests.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                No tests found. Try adjusting your search or filters.
              </TableCell>
            </TableRow>
          ) : (
            <>
              {tests.map((test, index) => (
                <React.Fragment key={test.id}>
                  <motion.tr
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className="border-b hover:bg-muted/50 transition-colors cursor-pointer"
                    onClick={() => setExpandedTest(expandedTest === test.id ? null : test.id)}
                  >
                    <TableCell className="p-4" onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        className="rounded border-gray-300"
                        checked={selectedTests.includes(test.id)}
                        onChange={() => toggleTestSelection(test.id)}
                      />
                    </TableCell>
                    <TableCell className="p-4">
                      <div>
                        <div className="font-medium">{test.name}</div>
                        <div className="text-sm text-muted-foreground truncate max-w-[300px]">
                          {test.description.length > 50 
                            ? `${test.description.substring(0, 50)}...` 
                            : test.description}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="p-4">
                      <Badge variant="outline" className="border-0 bg-blue-100 text-blue-800">
                        {test.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="p-4">{formatPrice(test.price)}</TableCell>
                    <TableCell className="p-4">
                      <Badge variant="outline" className={`${getStatusColor(test.status)} border-0`}>
                        {test.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="p-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem onClick={() => handleEditTest(test)}>
                            <Edit className="mr-2 h-4 w-4" /> Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => router.visit(route('admin.tests.show', test.id))}>
                            <Eye className="mr-2 h-4 w-4" /> View Details
                          </DropdownMenuItem>
                          {test.status === "active" ? (
                            <DropdownMenuItem onClick={() => handleToggleStatus(test)}>
                              <XCircle className="mr-2 h-4 w-4" /> Deactivate
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem onClick={() => handleToggleStatus(test)}>
                              <CheckCircle className="mr-2 h-4 w-4" /> Activate
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-red-600" onClick={() => handleDeleteTest(test.id)}>
                            <Trash2 className="mr-2 h-4 w-4" /> Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </motion.tr>
                  <AnimatePresence>
                    {expandedTest === test.id && (
                      <motion.tr
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <TableCell colSpan={6} className="bg-muted/30 p-0">
                          <div className="p-4">
                            <TestExpandedDetails test={test} />
                          </div>
                        </TableCell>
                      </motion.tr>
                    )}
                  </AnimatePresence>
                </React.Fragment>
              ))}
            </>
          )}
        </TableBody>
      </Table>
    </div>
  )
}

function TestTableSkeleton(): JSX.Element {
  return (
    <div className="rounded-md border shadow-sm overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50">
            <TableHead className="w-[50px]">
              <Skeleton className="h-4 w-4" />
            </TableHead>
            <TableHead>Test Name</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Price</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {Array.from({ length: 5 }).map((_, index) => (
            <TableRow key={index}>
              <TableCell className="p-4">
                <Skeleton className="h-4 w-4" />
              </TableCell>
              <TableCell className="p-4">
                <div className="space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-3 w-40" />
                </div>
              </TableCell>
              <TableCell className="p-4">
                <Skeleton className="h-6 w-20" />
              </TableCell>
              <TableCell className="p-4">
                <Skeleton className="h-4 w-16" />
              </TableCell>
              <TableCell className="p-4">
                <Skeleton className="h-6 w-16" />
              </TableCell>
              <TableCell className="p-4 text-right">
                <Skeleton className="h-8 w-8 ml-auto" />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}

interface TestExpandedDetailsProps {
  test: Test
}

function TestExpandedDetails({ test }: TestExpandedDetailsProps): JSX.Element {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="space-y-2">
        <h4 className="text-sm font-medium text-muted-foreground">Test Details</h4>
        <div className="space-y-1">
          <p className="text-sm">
            <span className="font-medium">Name:</span> {test.name}
          </p>
          <p className="text-sm">
            <span className="font-medium">Category:</span> {test.category}
          </p>
          <p className="text-sm">
            <span className="font-medium">Duration:</span> {test.duration} minutes
          </p>
        </div>
      </div>
      <div className="space-y-2">
        <h4 className="text-sm font-medium text-muted-foreground">Preparation</h4>
        <div className="space-y-1">
          <p className="text-sm whitespace-pre-wrap">{test.preparation || "No preparation required"}</p>
        </div>
      </div>
      <div className="space-y-2">
        <h4 className="text-sm font-medium text-muted-foreground">Description</h4>
        <div className="space-y-1">
          <p className="text-sm whitespace-pre-wrap">{test.description}</p>
        </div>
      </div>
    </div>
  )
} 