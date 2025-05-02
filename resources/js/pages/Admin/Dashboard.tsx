import { useState } from "react"
import { motion } from "framer-motion"
import {
  Users,
  Building,
  TestTube,
  CreditCard,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  DollarSign,
  ChevronRight,
  MoreHorizontal,
  Calendar,
} from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { RevenueChart } from "@/components/pages/admin/dashboard/revenue-chart"
import { UserGrowthChart } from "@/components/pages/admin/dashboard/user-growth-chart"
import { TestsDistributionChart } from "@/components/pages/admin/dashboard/tests-distribution-chart"
import { LabPerformanceChart } from "@/components/pages/admin/dashboard/lab-performance-chart"
import { Link, router } from "@inertiajs/react"
import MainLayout from "@/layouts/main-layout"

// Define types for the dashboard props
interface DashboardProps {
  summaryStats: {
    totalUsers: { value: number; change: number };
    activeLabs: { value: number; change: number };
    totalRevenue: { value: number; change: number };
    testsConducted: { value: number; change: number };
  };
  revenueData: Array<{ month: string; revenue: number }>;
  userGrowthData: Array<{ month: string; patients: number; doctors: number; labs: number }>;
  testsDistributionData: Array<{ name: string; value: number; color: string }>;
  labPerformanceData: Array<{ name: string; tests: number; revenue: number }>;
  recentUsers: Array<any>;
  recentTransactions: Array<any>;
  timeRange: string;
  periodDescription: string;
}

export default function AdminDashboard({
  summaryStats,
  revenueData,
  userGrowthData,
  testsDistributionData,
  labPerformanceData,
  recentUsers,
  recentTransactions,
  timeRange: initialTimeRange,
  periodDescription,
}: DashboardProps) {
  const [timeRange, setTimeRange] = useState(initialTimeRange)

  // Function to handle time range change
  const handleTimeRangeChange = (value: string) => {
    setTimeRange(value)
    router.get('/admin/dashboard', { timeRange: value }, { preserveState: true })
  }

  // Animation variants for staggered animations
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1 },
  }

  // Format currency
  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value)
  }

  return (
    <MainLayout>
      <div className="flex flex-col gap-6">
        {/* Header with welcome message and quick actions */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
            <p className="text-muted-foreground">
              Welcome back, Admin. Here's what's happening with your platform today.
            </p>
          </div>
          <div className="flex items-center gap-2">
          <Select value={timeRange} onValueChange={handleTimeRangeChange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select time range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">Last week</SelectItem>
              <SelectItem value="month">Last month</SelectItem>
              <SelectItem value="quarter">Last quarter</SelectItem>
              <SelectItem value="year">Last year</SelectItem>
            </SelectContent>
          </Select>
          </div>
        </div>

        {/* Period description */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="h-4 w-4" />
          <span>{periodDescription}</span>
        </div>

        {/* Key metrics */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
          variants={containerVariants}
          initial="hidden"
          animate="show"
        >
          <motion.div variants={itemVariants}>
            <Card className="overflow-hidden">
              <div className="h-1 w-full bg-blue-500"></div>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                <div className="rounded-full p-2 bg-blue-100 text-blue-700">
                  <Users className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{summaryStats.totalUsers.value.toLocaleString()}</div>
                <div className="flex items-center text-xs">
                  {summaryStats.totalUsers.change >= 0 ? (
                    <>
                  <ArrowUpRight className="mr-1 h-3 w-3 text-green-500" />
                      <span className="text-green-500">+{summaryStats.totalUsers.change}%</span>
                    </>
                  ) : (
                    <>
                      <ArrowDownRight className="mr-1 h-3 w-3 text-red-500" />
                      <span className="text-red-500">{summaryStats.totalUsers.change}%</span>
                    </>
                  )}
                  <span className="ml-1 text-muted-foreground">from previous period</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Card className="overflow-hidden">
              <div className="h-1 w-full bg-purple-500"></div>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Active Labs</CardTitle>
                <div className="rounded-full p-2 bg-purple-100 text-purple-700">
                  <Building className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{summaryStats.activeLabs.value.toLocaleString()}</div>
                <div className="flex items-center text-xs">
                  {summaryStats.activeLabs.change >= 0 ? (
                    <>
                  <ArrowUpRight className="mr-1 h-3 w-3 text-green-500" />
                      <span className="text-green-500">+{summaryStats.activeLabs.change}%</span>
                    </>
                  ) : (
                    <>
                      <ArrowDownRight className="mr-1 h-3 w-3 text-red-500" />
                      <span className="text-red-500">{summaryStats.activeLabs.change}%</span>
                    </>
                  )}
                  <span className="ml-1 text-muted-foreground">from previous period</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Card className="overflow-hidden">
              <div className="h-1 w-full bg-green-500"></div>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                <div className="rounded-full p-2 bg-green-100 text-green-700">
                  <DollarSign className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(summaryStats.totalRevenue.value)}</div>
                <div className="flex items-center text-xs">
                  {summaryStats.totalRevenue.change >= 0 ? (
                    <>
                  <ArrowUpRight className="mr-1 h-3 w-3 text-green-500" />
                      <span className="text-green-500">+{summaryStats.totalRevenue.change}%</span>
                    </>
                  ) : (
                    <>
                      <ArrowDownRight className="mr-1 h-3 w-3 text-red-500" />
                      <span className="text-red-500">{summaryStats.totalRevenue.change}%</span>
                    </>
                  )}
                  <span className="ml-1 text-muted-foreground">from previous period</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div variants={itemVariants}>
            <Card className="overflow-hidden">
              <div className="h-1 w-full bg-amber-500"></div>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Tests Conducted</CardTitle>
                <div className="rounded-full p-2 bg-amber-100 text-amber-700">
                  <TestTube className="h-4 w-4" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{summaryStats.testsConducted.value.toLocaleString()}</div>
                <div className="flex items-center text-xs">
                  {summaryStats.testsConducted.change >= 0 ? (
                    <>
                  <ArrowUpRight className="mr-1 h-3 w-3 text-green-500" />
                      <span className="text-green-500">+{summaryStats.testsConducted.change}%</span>
                    </>
                  ) : (
                    <>
                      <ArrowDownRight className="mr-1 h-3 w-3 text-red-500" />
                      <span className="text-red-500">{summaryStats.testsConducted.change}%</span>
                    </>
                  )}
                  <span className="ml-1 text-muted-foreground">from previous period</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </motion.div>

        {/* Main content area with tabs */}
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="users">Users</TabsTrigger>
            <TabsTrigger value="labs">Labs & Tests</TabsTrigger>
            <TabsTrigger value="payments">Payments</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Revenue Chart */}
              <Card className="col-span-1">
                <CardHeader>
                  <CardTitle>Revenue Overview</CardTitle>
                  <CardDescription>Revenue breakdown for {periodDescription.toLowerCase()}</CardDescription>
                </CardHeader>
                <CardContent className="h-[300px]">
                  <RevenueChart data={revenueData} />
                </CardContent>
              </Card>

              {/* User Growth Chart */}
              <Card className="col-span-1">
                <CardHeader>
                  <CardTitle>User Growth</CardTitle>
                  <CardDescription>New registrations for {periodDescription.toLowerCase()}</CardDescription>
                </CardHeader>
                <CardContent className="h-[300px]">
                  <UserGrowthChart data={userGrowthData} />
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Quick Actions */}
              <Card className="col-span-1">
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                  <CardDescription>Frequently used tasks</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button className="w-full justify-between" asChild>
                    <Link href="/admin/users">
                      Manage Users <Users className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button className="w-full justify-between" asChild>
                    <Link href="/admin/labs">
                      Manage Labs <Building className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button className="w-full justify-between" variant="outline">
                    <Link href="/admin/tests">
                      Configure Tests <TestTube className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button className="w-full justify-between" variant="outline">
                    <Link href="/admin/payments">
                      View Transactions <CreditCard className="h-4 w-4" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card className="col-span-1 md:col-span-2">
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Recent Activity</CardTitle>
                    <CardDescription>Latest actions and updates</CardDescription>
                  </div>
                  <Button variant="ghost" size="sm" className="gap-1 text-xs">
                    View All <ChevronRight className="h-3 w-3" />
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recentTransactions.map((transaction, index) => (
                      <div key={index} className="flex items-start gap-4">
                        <div className="mt-0.5 rounded-full p-1.5 bg-green-100 text-green-700">
                          <CreditCard className="h-4 w-4" />
                        </div>
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-medium">
                              Payment {transaction.status === 'completed' ? 'received' : 'pending'}
                            </p>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-6 w-6">
                                  <MoreHorizontal className="h-3 w-3" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem>View Details</DropdownMenuItem>
                                <DropdownMenuItem>Mark as Read</DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            ${transaction.amount} for {transaction.test} by {transaction.user.name}
                          </p>
                          <p className="text-xs text-muted-foreground">{transaction.date}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">User Management</h2>
              <Button asChild>
                <Link href="/admin/users">
                  <Users className="mr-2 h-4 w-4" />
                  Manage Users
                </Link>
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* User Distribution Chart */}
              <Card>
                <CardHeader>
                  <CardTitle>User Distribution</CardTitle>
                  <CardDescription>Breakdown by role</CardDescription>
                </CardHeader>
                <CardContent className="h-[300px]">
                  <TestsDistributionChart data={testsDistributionData} />
                </CardContent>
              </Card>

              {/* Recent Users */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Recent Users</CardTitle>
                    <CardDescription>Newly registered users</CardDescription>
                  </div>
                  <Button variant="ghost" size="sm" className="gap-1 text-xs">
                    View All <ChevronRight className="h-3 w-3" />
                  </Button>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recentUsers.map((user, index) => (
                      <div key={index} className="flex items-center gap-4">
                        <Avatar>
                          <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-medium">{user.name}</p>
                            <Badge
                              variant="outline"
                              className={
                                user.role === "client"
                                  ? "bg-blue-100 text-blue-800 border-0"
                                  : user.role === "admin"
                                  ? "bg-red-100 text-red-800 border-0"
                                  : "bg-purple-100 text-purple-800 border-0"
                              }
                            >
                              {user.role === "client" 
                                ? "Patient" 
                                : user.role === "lab_owner" 
                                  ? "Lab Owner" 
                                  : "Admin"}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{user.email}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(user.created_at).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Labs & Tests Tab */}
          <TabsContent value="labs" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Labs & Tests Management</h2>
              <div className="flex gap-2">
                <Button variant="outline" asChild>
                  <Link href="/admin/tests">
                    <TestTube className="mr-2 h-4 w-4" />
                    Manage Tests
                  </Link>
                </Button>
                <Button asChild>
                  <Link href="/admin/labs">
                    <Building className="mr-2 h-4 w-4" />
                    Manage Labs
                  </Link>
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Test Distribution Chart */}
              <Card>
                <CardHeader>
                  <CardTitle>Test Type Distribution</CardTitle>
                  <CardDescription>Test distribution for {periodDescription.toLowerCase()}</CardDescription>
                </CardHeader>
                <CardContent className="h-[300px]">
                  <TestsDistributionChart data={testsDistributionData} />
                </CardContent>
              </Card>

              {/* Lab Performance Chart */}
              <Card>
                <CardHeader>
                  <CardTitle>Top Performing Labs</CardTitle>
                  <CardDescription>Performance in {periodDescription.toLowerCase()}</CardDescription>
                </CardHeader>
                <CardContent className="h-[300px]">
                  <LabPerformanceChart data={labPerformanceData} />
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Payments Tab */}
          <TabsContent value="payments" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Payment Management</h2>
              <Button asChild>
                <Link href="/admin/payments">
                  <CreditCard className="mr-2 h-4 w-4" />
                  View All Transactions
                </Link>
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {/* Revenue Chart */}
              <Card>
                <CardHeader>
                  <CardTitle>Revenue Overview</CardTitle>
                  <CardDescription>Revenue trend for {periodDescription.toLowerCase()}</CardDescription>
                </CardHeader>
                <CardContent className="h-[300px]">
                  <RevenueChart data={revenueData} />
                </CardContent>
              </Card>

              {/* Recent Transactions */}
              <Card>
                <CardHeader>
                  <CardTitle>Recent Transactions</CardTitle>
                  <CardDescription>Latest payments received</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recentTransactions.map((transaction, index) => (
                      <div key={index} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                        <div className="flex items-center gap-4">
                          <Avatar>
                            <AvatarFallback>{transaction.user.name.charAt(0)}</AvatarFallback>
                          </Avatar>
                  <div>
                            <p className="text-sm font-medium">{transaction.user.name}</p>
                            <p className="text-sm text-muted-foreground">{transaction.test}</p>
                            <p className="text-xs text-muted-foreground">{transaction.date}</p>
                    </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">${transaction.amount}</p>
                          <Badge 
                            variant="outline" 
                            className={transaction.status === 'completed' 
                              ? "bg-green-100 text-green-800 border-0" 
                              : "bg-amber-100 text-amber-800 border-0"
                            }
                          >
                            {transaction.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  )
}

