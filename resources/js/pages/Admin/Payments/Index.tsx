import React, { useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import MainLayout from '@/layouts/main-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Calendar, Download, Filter, MoreHorizontal, Search } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import StatCard from '@/components/pages/admin/payments/stat-card';
import RevenueChart from '@/components/pages/admin/payments/revenue-chart';
import PaymentMethodsPieChart from '@/components/pages/admin/payments/payment-methods-chart';
import StatusDistributionChart from '@/components/pages/admin/payments/status-distribution-chart';
import PaymentStatusBadge from '@/components/pages/admin/payments/payment-status-badge';
import { PaginationWithInfo } from '@/components/ui/pagination-with-info';

interface Payment {
  id: number;
  appointment_id: number;
  amount: number;
  payment_id: string;
  status: 'completed' | 'pending' | 'failed' | 'refunded';
  payment_method: string;
  created_at: string;
  updated_at: string;
  appointment: {
    id: number;
    laboratory: {
      id: number;
      name: string;
    };
    user: {
      id: number;
      name: string;
      email: string;
    };
    testType: {
      id: number;
      name: string;
    };
    appointment_date: string;
  };
}

interface Stats {
  totalRevenue: number;
  todayRevenue: number;
  last7DaysRevenue: number;
  totalPayments: number;
  completedPayments: number;
  pendingPayments: number;
  failedPayments: number;
  refundedPayments: number;
  avgPaymentValue: number;
}

interface ChartData {
  revenue: Array<{ date: string; amount: number }>;
  paymentMethods: Array<{ method: string; count: number }>;
  statusDistribution: Array<{ status: string; count: number }>;
}

interface PageProps {
  payments: {
    data: Payment[];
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
  stats: Stats;
  filters: {
    search: string;
    status: string;
    dateRange: string;
    perPage: number;
  };
  chartData: ChartData;
}

const PaymentsPage = ({ payments, stats, filters, chartData }: PageProps) => {
  const [activeTab, setActiveTab] = useState('overview');
  
  const { data, setData, get, processing } = useForm({
    search: filters.search || '',
    status: filters.status || 'all',
    dateRange: filters.dateRange || 'all',
    perPage: filters.perPage || 10,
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
    get(route('admin.payments'), {
      preserveState: true,
      replace: true,
      only: ['payments'],
    });
  };

  // Reset filters
  const resetFilters = () => {
    setData({
      search: '',
      status: 'all',
      dateRange: 'all',
      perPage: 10,
    });
    get(route('admin.payments'), {
      preserveState: true,
      replace: true,
      only: ['payments'],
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
    get(`${payments.meta.path}?page=${page}`, {
      preserveState: true,
      replace: true,
      only: ['payments'],
    });
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  // Format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <MainLayout>
      <Head title="Payment Management" />
      <div className="container mx-auto py-6 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Payment Management</h1>
            <p className="text-muted-foreground">Manage and analyze payment data</p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="payments">All Payments</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard 
                title="Total Revenue" 
                value={formatCurrency(stats?.totalRevenue || 0)}
                icon="dollar" 
                trend={10} 
                description="All time"
              />
              <StatCard 
                title="Today's Revenue" 
                value={formatCurrency(stats?.todayRevenue || 0)}
                icon="calendar" 
                trend={5} 
                description="Today"
              />
              <StatCard 
                title="Total Payments" 
                value={String(stats?.totalPayments || 0)}
                icon="creditCard" 
                trend={12} 
                description="All payments"
              />
              <StatCard 
                title="Average Value" 
                value={formatCurrency(stats?.avgPaymentValue || 0)}
                icon="trendingUp" 
                trend={3} 
                description="Per payment"
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Revenue Overview</CardTitle>
                  <CardDescription>Revenue for the last 30 days</CardDescription>
                </CardHeader>
                <CardContent>
                  <RevenueChart data={chartData.revenue} />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Payment Status</CardTitle>
                  <CardDescription>Distribution by status</CardDescription>
                </CardHeader>
                <CardContent>
                  <StatusDistributionChart data={chartData.statusDistribution} />
                </CardContent>
                <CardFooter className="flex justify-between text-sm">
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1 w-full">
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 rounded-full bg-green-500"></div>
                      <span>Completed ({stats?.completedPayments || 0})</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                      <span>Pending ({stats?.pendingPayments || 0})</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 rounded-full bg-red-500"></div>
                      <span>Failed ({stats?.failedPayments || 0})</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                      <span>Refunded ({stats?.refundedPayments || 0})</span>
                    </div>
                  </div>
                </CardFooter>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Payment Methods</CardTitle>
                  <CardDescription>Distribution by method</CardDescription>
                </CardHeader>
                <CardContent>
                  <PaymentMethodsPieChart data={chartData.paymentMethods} />
                </CardContent>
              </Card>

              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Recent Payments</CardTitle>
                  <CardDescription>Latest payments received</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>ID</TableHead>
                        <TableHead>Patient</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {payments?.data?.slice(0, 5).map((payment) => (
                        <TableRow key={payment.id}>
                          <TableCell className="font-medium">#{payment.id}</TableCell>
                          <TableCell>{payment.appointment?.user?.name || 'User not available'}</TableCell>
                          <TableCell>{formatCurrency(payment.amount)}</TableCell>
                          <TableCell>
                            <PaymentStatusBadge status={payment.status} />
                          </TableCell>
                          <TableCell>{formatDate(payment.created_at)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
                <CardFooter>
                  <Button asChild variant="outline" className="w-full">
                    <Link href="#" onClick={() => setActiveTab('payments')}>View All Payments</Link>
                  </Button>
                </CardFooter>
              </Card>
            </div>
          </TabsContent>

          {/* Payments Tab */}
          <TabsContent value="payments" className="space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle>All Payments</CardTitle>
                <CardDescription>Manage and filter payment records</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
                  <div className="relative w-full sm:w-72">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
                    <Input
                      type="search"
                      placeholder="Search payments..."
                      className="pl-8 w-full"
                      name="search"
                      value={data.search}
                      onChange={handleInputChange}
                      onKeyDown={handleSearchKeyDown}
                    />
                  </div>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <Select
                      name="status"
                      value={data.status}
                      onValueChange={(value) => handleFilterChange('status', value)}
                    >
                      <SelectTrigger className="w-[130px]">
                        <div className="flex items-center gap-2">
                          <Filter className="h-4 w-4" />
                          <span>Status</span>
                        </div>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="completed">Completed</SelectItem>
                        <SelectItem value="pending">Pending</SelectItem>
                        <SelectItem value="failed">Failed</SelectItem>
                        <SelectItem value="refunded">Refunded</SelectItem>
                      </SelectContent>
                    </Select>

                    <Select
                      name="dateRange"
                      value={data.dateRange}
                      onValueChange={(value) => handleFilterChange('dateRange', value)}
                    >
                      <SelectTrigger className="w-[130px]">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4" />
                          <span>Date</span>
                        </div>
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Time</SelectItem>
                        <SelectItem value="today">Today</SelectItem>
                        <SelectItem value="week">This Week</SelectItem>
                        <SelectItem value="month">This Month</SelectItem>
                        <SelectItem value="year">This Year</SelectItem>
                      </SelectContent>
                    </Select>

                    <Button variant="outline" onClick={applyFilters} disabled={processing}>
                      Apply
                    </Button>

                    <Button variant="ghost" onClick={resetFilters} disabled={processing}>
                      Reset
                    </Button>
                  </div>
                </div>

                <div className="rounded-md border overflow-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[80px]">ID</TableHead>
                        <TableHead>Patient</TableHead>
                        <TableHead>Test</TableHead>
                        <TableHead>Laboratory</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {!payments?.data?.length ? (
                        <TableRow>
                          <TableCell colSpan={8} className="text-center py-10">
                            No payments found. Try adjusting your filters.
                          </TableCell>
                        </TableRow>
                      ) : (
                        payments.data.map((payment) => (
                          <TableRow key={payment.id}>
                            <TableCell className="font-medium">#{payment.id}</TableCell>
                            <TableCell>
                              {payment.appointment?.user ? (
                                <>
                                  <div className="font-medium">{payment.appointment.user.name}</div>
                                  <div className="text-sm text-muted-foreground">{payment.appointment.user.email}</div>
                                </>
                              ) : (
                                <div className="text-muted-foreground">User not available</div>
                              )}
                            </TableCell>
                            <TableCell>
                              {payment.appointment?.testType?.name || 'Test not available'}
                            </TableCell>
                            <TableCell>
                              {payment.appointment?.laboratory?.name || 'Lab not available'}
                            </TableCell>
                            <TableCell className="text-right font-medium">{formatCurrency(payment.amount)}</TableCell>
                            <TableCell>
                              <PaymentStatusBadge status={payment.status} />
                            </TableCell>
                            <TableCell>{formatDate(payment.created_at)}</TableCell>
                            <TableCell className="text-right">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" className="h-8 w-8 p-0">
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem asChild>
                                    <Link href={route('admin.payments.show', payment.id)}>
                                      View Details
                                    </Link>
                                  </DropdownMenuItem>
                                  <DropdownMenuItem>Download Invoice</DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>

                {payments?.meta?.last_page > 1 && (
                  <div className="flex justify-center mt-4">
                    <PaginationWithInfo
                      currentPage={payments.meta.current_page}
                      lastPage={payments.meta.last_page}
                      total={payments.meta.total}
                      from={payments.meta.from}
                      to={payments.meta.to}
                      itemsName="payments"
                      preserveState={true}
                    />
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>Revenue by Date</CardTitle>
                  <CardDescription>Daily revenue for the last 30 days</CardDescription>
                </CardHeader>
                <CardContent className="h-[400px]">
                  <RevenueChart data={chartData?.revenue || []} />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Payment Methods</CardTitle>
                  <CardDescription>Distribution of payment methods</CardDescription>
                </CardHeader>
                <CardContent className="h-[400px]">
                  <PaymentMethodsPieChart data={chartData?.paymentMethods || []} />
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Payment Status Distribution</CardTitle>
                <CardDescription>Overview of payment statuses</CardDescription>
              </CardHeader>
              <CardContent className="h-[300px]">
                <StatusDistributionChart data={chartData?.statusDistribution || []} />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
};

export default PaymentsPage; 