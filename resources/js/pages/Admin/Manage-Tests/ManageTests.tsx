import React, { useState, useEffect } from 'react';
import { Link, useForm, Head, router } from '@inertiajs/react';
import { Button } from "@/components/ui/button";
import { CardHeader, CardContent, Card, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ArrowUpDown, ChevronDown, Filter, MoreHorizontal, Plus, Search, Trash } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";
import MainLayout from '@/layouts/main-layout';
import axios from 'axios';
import TestFormModal from '@/components/pages/admin/tests/test-form-modal';
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { PaginationWithInfo } from "@/components/ui/pagination-with-info";

// Define interfaces
interface Test {
  id: number;
  name: string;
  description: string;
  price: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface Category {
  id: number;
  name: string;
  count: number;
}

interface PageProps {
  tests: {
    data: Test[];
    links: any[];
    meta: {
      current_page: number;
      from: number;
      last_page: number;
      path: string;
      per_page: number;
      to: number;
      total: number;
    };
  };
  filters: {
    search: string;
    status: string;
  };
  categories: Category[];
}

// Form data structure
interface FormData {
  search: string;
  status: string;
  perPage: number;
}

const statusOptions = [
  { label: 'All', value: 'all' },
  { label: 'Active', value: 'active' },
  { label: 'Inactive', value: 'inactive' },
];

const ManageTestsPage: React.FC<PageProps> = ({ tests, filters, categories }) => {
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedTest, setSelectedTest] = useState<Test | null>(null);
  const [testsToDelete, setTestsToDelete] = useState<number[]>([]);
  const [selectedTests, setSelectedTests] = useState<number[]>([]);
  const [isBulkActionOpen, setIsBulkActionOpen] = useState(false);

  // Form for search and filters
  const { data, setData, get, processing } = useForm({
    search: filters?.search || '',
    status: filters?.status || 'all',
    perPage: tests?.meta?.per_page || 10,
  });

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setData(name as any, value);
  };

  // Handle filter change
  const handleFilterChange = (name: string, value: string) => {
    setData(name as any, value);
  };

  // Apply filters
  const applyFilters = () => {
    get(route('admin.tests.index'), {
      preserveState: true,
      replace: true,
      only: ['tests'],
    });
  };

  // Reset filters
  const resetFilters = () => {
    setData({
      search: '',
      status: 'all',
      perPage: 10,
    });
    get(route('admin.tests.index'), {
      preserveState: true,
      replace: true,
      only: ['tests'],
    });
  };

  // Handle search on Enter key
  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      applyFilters();
    }
  };

  // Handle page change
  const handlePageChange = (page: number) => {
    get(`${tests?.meta?.path || route('admin.tests.index')}?page=${page}`, {
      preserveState: true,
      replace: true,
      only: ['tests'],
    });
  };

  // Handle per page change
  const handlePerPageChange = (value: string) => {
    setData('perPage', parseInt(value, 10));
    get(route('admin.tests.index'), {
      preserveState: true,
      replace: true,
      only: ['tests'],
    });
  };

  // Open form modal for creating a new test
  const handleAddTest = () => {
    setSelectedTest(null);
    setIsFormModalOpen(true);
  };

  // Open form modal for editing a test
  const handleEditTest = (test: Test) => {
    setSelectedTest(test);
    setIsFormModalOpen(true);
  };

  // Open delete dialog for a single test
  const handleDeleteTest = (test: Test) => {
    setSelectedTest(test);
    setTestsToDelete([test.id]);
    setIsDeleteDialogOpen(true);
  };

  // Handle bulk test selection
  const handleTestSelection = (testId: number) => {
    setSelectedTests(prev => {
      if (prev.includes(testId)) {
        return prev.filter(id => id !== testId);
      } else {
        return [...prev, testId];
      }
    });
  };

  // Handle select all tests
  const handleSelectAll = () => {
    if (selectedTests.length === (tests?.data?.length || 0)) {
      setSelectedTests([]);
    } else {
      setSelectedTests((tests?.data || []).map(test => test.id));
    }
  };

  // Handle bulk action selection
  const handleBulkAction = (action: string) => {
    if (action === 'delete') {
      setTestsToDelete(selectedTests);
      setIsDeleteDialogOpen(true);
    } else if (action === 'active' || action === 'inactive') {
      axios.post(route('admin.tests.bulk-update'), {
        ids: selectedTests,
        status: action
      }).then(response => {
        toast.success(`${selectedTests.length} tests updated successfully`);
        // Refresh the data
        get(route('admin.tests.index'), {
          preserveState: true,
          replace: true,
          only: ['tests'],
        });
        setSelectedTests([]);
      }).catch(error => {
        toast.error("Failed to update tests");
      });
    }
    setIsBulkActionOpen(false);
  };

  // Delete selected tests
  const confirmDelete = () => {
    axios.delete(route('admin.tests.destroy'), {
      data: { ids: testsToDelete }
    }).then(response => {
      toast.success(`${testsToDelete.length} ${testsToDelete.length === 1 ? 'test' : 'tests'} deleted successfully`);
      // Refresh the data
      get(route('admin.tests.index'), {
        preserveState: true,
        replace: true,
        only: ['tests'],
      });
      setSelectedTests(selectedTests.filter(id => !testsToDelete.includes(id)));
      setIsDeleteDialogOpen(false);
    }).catch(error => {
      toast.error("Failed to delete tests");
    });
  };

  // Get status badge color
  const getStatusBadge = (isActive: boolean) => {
    return isActive ? (
      <Badge className="bg-green-500 hover:bg-green-600">Active</Badge>
    ) : (
      <Badge variant="outline" className="text-gray-500 border-gray-300">Inactive</Badge>
    );
  };

  return (
    <MainLayout>
      <Head title="Manage Tests" />
      <div className="container mx-auto py-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl font-bold tracking-tight">Tests Management</h2>
          <Button onClick={handleAddTest}>
            <Plus className="mr-2 h-4 w-4" /> Add Test
          </Button>
        </div>

        <Card className="mb-6">
          <CardHeader className="pb-2">
            <CardTitle>Test List</CardTitle>
            <CardDescription>Manage your medical tests offerings</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
              {/* Search input */}
              <div className="relative w-full sm:w-80">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                <Input
                  type="search"
                  placeholder="Search tests..."
                  className="pl-8 w-full"
                  name="search"
                  value={data.search}
                  onChange={handleInputChange}
                  onKeyDown={handleSearchKeyDown}
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                {/* Status filter */}
                <Select
                  name="status"
                  value={data.status}
                  onValueChange={(value) => handleFilterChange('status', value)}
                >
                  <SelectTrigger className="w-[180px]">
                    <div className="flex items-center gap-2">
                      <Filter className="h-4 w-4" />
                      <span>Status</span>
                    </div>
                  </SelectTrigger>
                  <SelectContent>
                    {statusOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                {/* Apply filters button */}
                <Button variant="outline" onClick={applyFilters} disabled={processing}>
                  Apply
                </Button>

                {/* Reset filters button */}
                <Button variant="ghost" onClick={resetFilters} disabled={processing}>
                  Reset
                </Button>

                {/* Per page selector */}
                <Select
                  value={data.perPage.toString()}
                  onValueChange={handlePerPageChange}
                >
                  <SelectTrigger className="w-[120px]">
                    <span>{data.perPage} per page</span>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">10 per page</SelectItem>
                    <SelectItem value="25">25 per page</SelectItem>
                    <SelectItem value="50">50 per page</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Bulk actions */}
            {selectedTests.length > 0 && (
              <div className="flex items-center justify-between bg-gray-50 p-2 rounded-md mb-4">
                <span className="text-sm font-medium">{selectedTests.length} items selected</span>
                <DropdownMenu open={isBulkActionOpen} onOpenChange={setIsBulkActionOpen}>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm">
                      Bulk Actions <ChevronDown className="ml-2 h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent>
                    <DropdownMenuItem onClick={() => handleBulkAction('active')}>
                      Mark as Active
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleBulkAction('inactive')}>
                      Mark as Inactive
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => handleBulkAction('delete')}>
                      <Trash className="mr-2 h-4 w-4 text-red-500" />
                      <span className="text-red-500">Delete Selected</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            )}

            {/* Tests Table */}
            <div className="rounded-md border overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[50px]">
                      <input
                        type="checkbox"
                        checked={selectedTests.length === (tests?.data?.length || 0) && (tests?.data?.length || 0) > 0}
                        onChange={handleSelectAll}
                        className="rounded border-gray-300"
                      />
                    </TableHead>
                    <TableHead className="w-[200px]">Name</TableHead>
                    <TableHead className="hidden md:table-cell">Description</TableHead>
                    <TableHead className="w-[100px] hidden sm:table-cell">Price</TableHead>
                    <TableHead className="w-[100px]">Status</TableHead>
                    <TableHead className="w-[80px] text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {!tests?.data || tests.data.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-10 text-gray-500">
                        No tests found. Try adjusting your search or filters.
                      </TableCell>
                    </TableRow>
                  ) : (
                    tests.data.map((test) => (
                      <TableRow key={test.id}>
                        <TableCell>
                          <input
                            type="checkbox"
                            checked={selectedTests.includes(test.id)}
                            onChange={() => handleTestSelection(test.id)}
                            className="rounded border-gray-300"
                          />
                        </TableCell>
                        <TableCell>
                          <Link href={route('admin.tests.show', test.id)} className="font-medium hover:underline">
                            {test.name}
                          </Link>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          <div className="truncate max-w-[300px]">{test.description}</div>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          ${typeof test.price === 'number' ? 
                            test.price.toFixed(2) : 
                            (parseFloat(test.price as any) || 0).toFixed(2)
                          }
                        </TableCell>
                        <TableCell>{getStatusBadge(test.is_active)}</TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" className="h-8 w-8 p-0">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleEditTest(test)}>
                                Edit
                              </DropdownMenuItem>
                              <Link href={route('admin.tests.show', test.id)}>
                                <DropdownMenuItem>
                                  View Details
                                </DropdownMenuItem>
                              </Link>
                              <DropdownMenuItem 
                                onClick={() => {
                                  axios.patch(route('admin.tests.update-status', test.id), {
                                    status: test.is_active ? 'inactive' : 'active'
                                  }).then(response => {
                                    toast.success(`Test status updated to ${test.is_active ? 'inactive' : 'active'}`);
                                    // Refresh the data
                                    router.reload()
                                  }).catch(error => {
                                    toast.error("Failed to update test status");
                                  });
                                }}
                              >
                                {test.is_active ? 'Deactivate' : 'Activate'}
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem onClick={() => handleDeleteTest(test)} className="text-red-500">
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            {tests?.meta?.last_page > 1 && (
              <div className="flex items-center justify-center space-x-6 mt-4">
                <PaginationWithInfo
                  currentPage={tests?.meta?.current_page || 1}
                  lastPage={tests?.meta?.last_page || 1}
                  total={tests?.meta?.total || 0}
                  from={tests?.meta?.from || 0}
                  to={tests?.meta?.to || 0}
                  itemsName="tests"
                  preserveState={true}
                />
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Test Form Modal */}
      <TestFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        test={selectedTest}
        onSuccess={() => {
          setIsFormModalOpen(false);
          get(route('admin.tests.index'), {
            preserveState: true,
            replace: true,
            only: ['tests'],
          });
        }}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={confirmDelete}
        title={`Delete ${testsToDelete.length > 1 ? 'Tests' : 'Test'}`}
        description={`Are you sure you want to delete ${testsToDelete.length > 1 ? 'these tests' : 'this test'}? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
      />
    </MainLayout>
  );
};

export default ManageTestsPage; 