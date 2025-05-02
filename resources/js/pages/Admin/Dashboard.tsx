import { useState } from "react"
import { motion } from "framer-motion"
import {
  Users,
  Building,
  TestTube,
  CreditCard,
  ArrowUpRight,
  Activity,
  Bell,
  Search,
  DollarSign,
  ChevronRight,
  MoreHorizontal,
} from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { RevenueChart } from "@/components/pages/admin/dashboard/revenue-chart"
import { UserGrowthChart } from "@/components/pages/admin/dashboard/user-growth-chart"
import { TestsDistributionChart } from "@/components/pages/admin/dashboard/tests-distribution-chart"
import { LabPerformanceChart } from "@/components/pages/admin/dashboard/lab-performance-chart"
import {Link} from "@inertiajs/react"
import AppLayout from "@/layouts/app-layout"
import { BreadcrumbItem } from "@/types"
import MainLayout from "@/layouts/main-layout"

export default function AdminDashboard() {
  const [timeRange, setTimeRange] = useState("7d")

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

  const breadcrumbs: BreadcrumbItem[] = [
    {
      title: 'Dashboard',
      href: '/dashboard',
    },
    {
      title: 'Manage Labs',
      href: '/admin/labs',
    }
  ];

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
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input type="search" placeholder="Search..." className="w-[200px] pl-8 rounded-full" />
            </div>
            <Button variant="outline" size="icon" className="rounded-full relative">
              <Bell className="h-5 w-5" />
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] text-white">
                3
              </span>
            </Button>
          </div>
        </div>

        {/* Time range selector */}
        <div className="flex justify-end">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select time range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="24h">Last 24 hours</SelectItem>
              <SelectItem value="7d">Last 7 days</SelectItem>
              <SelectItem value="30d">Last 30 days</SelectItem>
              <SelectItem value="90d">Last 90 days</SelectItem>
              <SelectItem value="1y">Last year</SelectItem>
            </SelectContent>
          </Select>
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
                <div className="text-2xl font-bold">1,234</div>
                <div className="flex items-center text-xs">
                  <ArrowUpRight className="mr-1 h-3 w-3 text-green-500" />
                  <span className="text-green-500">+12.5%</span>
                  <span className="ml-1 text-muted-foreground">from last {timeRange}</span>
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
                <div className="text-2xl font-bold">23</div>
                <div className="flex items-center text-xs">
                  <ArrowUpRight className="mr-1 h-3 w-3 text-green-500" />
                  <span className="text-green-500">+4.3%</span>
                  <span className="ml-1 text-muted-foreground">from last {timeRange}</span>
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
                <div className="text-2xl font-bold">$24,389</div>
                <div className="flex items-center text-xs">
                  <ArrowUpRight className="mr-1 h-3 w-3 text-green-500" />
                  <span className="text-green-500">+18.2%</span>
                  <span className="ml-1 text-muted-foreground">from last {timeRange}</span>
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
                <div className="text-2xl font-bold">5,678</div>
                <div className="flex items-center text-xs">
                  <ArrowUpRight className="mr-1 h-3 w-3 text-green-500" />
                  <span className="text-green-500">+7.8%</span>
                  <span className="ml-1 text-muted-foreground">from last {timeRange}</span>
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
                  <CardDescription>Monthly revenue breakdown</CardDescription>
                </CardHeader>
                <CardContent className="h-[300px]">
                  <RevenueChart />
                </CardContent>
              </Card>

              {/* User Growth Chart */}
              <Card className="col-span-1">
                <CardHeader>
                  <CardTitle>User Growth</CardTitle>
                  <CardDescription>New user registrations over time</CardDescription>
                </CardHeader>
                <CardContent className="h-[300px]">
                  <UserGrowthChart />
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
                    <Link href="/dashboard/admin/users">
                      Manage Users <Users className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button className="w-full justify-between" asChild>
                    <Link href="/dashboard/admin/labs">
                      Manage Labs <Building className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button className="w-full justify-between" variant="outline">
                    <Link href="/dashboard/admin/tests">
                      Configure Tests <TestTube className="h-4 w-4" />
                    </Link>
                  </Button>
                  <Button className="w-full justify-between" variant="outline">
                    <Link href="/dashboard/admin/payments">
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
                    {[
                      {
                        action: "New user registered",
                        details: "John Doe (Patient)",
                        time: "10 minutes ago",
                        icon: <Users className="h-4 w-4" />,
                        color: "bg-blue-100 text-blue-700",
                      },
                      {
                        action: "Payment received",
                        details: "$120.00 for Complete Blood Count",
                        time: "1 hour ago",
                        icon: <CreditCard className="h-4 w-4" />,
                        color: "bg-green-100 text-green-700",
                      },
                      {
                        action: "New lab added",
                        details: "MedExpress Labs",
                        time: "3 hours ago",
                        icon: <Building className="h-4 w-4" />,
                        color: "bg-purple-100 text-purple-700",
                      },
                      {
                        action: "System update completed",
                        details: "Version 2.1.0 deployed",
                        time: "1 day ago",
                        icon: <Activity className="h-4 w-4" />,
                        color: "bg-amber-100 text-amber-700",
                      },
                    ].map((activity, index) => (
                      <div key={index} className="flex items-start gap-4">
                        <div className={`mt-0.5 rounded-full p-1.5 ${activity.color}`}>{activity.icon}</div>
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-medium">{activity.action}</p>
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
                          <p className="text-sm text-muted-foreground">{activity.details}</p>
                          <p className="text-xs text-muted-foreground">{activity.time}</p>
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
                <Link href="/dashboard/admin/users">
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
                  <TestsDistributionChart />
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
                    {[
                      {
                        name: "John Doe",
                        email: "john@example.com",
                        role: "Patient",
                        time: "10 minutes ago",
                      },
                      {
                        name: "Dr. Sarah Johnson",
                        email: "sarah@example.com",
                        role: "Doctor",
                        time: "2 hours ago",
                      },
                      {
                        name: "MedExpress Labs",
                        email: "info@medexpress.com",
                        role: "Laboratory",
                        time: "1 day ago",
                      },
                    ].map((user, index) => (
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
                                user.role === "Patient"
                                  ? "bg-blue-100 text-blue-800 border-0"
                                  : user.role === "Doctor"
                                    ? "bg-green-100 text-green-800 border-0"
                                    : "bg-purple-100 text-purple-800 border-0"
                              }
                            >
                              {user.role}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{user.email}</p>
                          <p className="text-xs text-muted-foreground">{user.time}</p>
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
                  <Link href="/dashboard/admin/tests">
                    <TestTube className="mr-2 h-4 w-4" />
                    Manage Tests
                  </Link>
                </Button>
                <Button asChild>
                  <Link href="/dashboard/admin/labs">
                    <Building className="mr-2 h-4 w-4" />
                    Manage Labs
                  </Link>
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Tests Distribution Chart */}
              <Card>
                <CardHeader>
                  <CardTitle>Tests Distribution</CardTitle>
                  <CardDescription>Most popular test types</CardDescription>
                </CardHeader>
                <CardContent className="h-[300px]">
                  <TestsDistributionChart />
                </CardContent>
              </Card>

              {/* Lab Performance Chart */}
              <Card>
                <CardHeader>
                  <CardTitle>Lab Performance</CardTitle>
                  <CardDescription>Tests conducted by top labs</CardDescription>
                </CardHeader>
                <CardContent className="h-[300px]">
                  <LabPerformanceChart />
                </CardContent>
              </Card>
            </div>

            {/* Recent Tests */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Recent Tests</CardTitle>
                  <CardDescription>Latest test bookings</CardDescription>
                </div>
                <Button variant="ghost" size="sm" className="gap-1 text-xs">
                  View All <ChevronRight className="h-3 w-3" />
                </Button>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4 font-medium">Patient</th>
                        <th className="text-left py-3 px-4 font-medium">Test</th>
                        <th className="text-left py-3 px-4 font-medium">Laboratory</th>
                        <th className="text-left py-3 px-4 font-medium">Date</th>
                        <th className="text-left py-3 px-4 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        {
                          patient: "John Doe",
                          test: "Complete Blood Count",
                          lab: "LifeCare Diagnostics",
                          date: "2023-11-15",
                          status: "Completed",
                        },
                        {
                          patient: "Jane Smith",
                          test: "Lipid Profile",
                          lab: "MedExpress Labs",
                          date: "2023-11-16",
                          status: "Scheduled",
                        },
                        {
                          patient: "Alice Johnson",
                          test: "Thyroid Function",
                          lab: "Precision Diagnostics",
                          date: "2023-11-14",
                          status: "Processing",
                        },
                      ].map((test, index) => (
                        <tr key={index} className="border-b">
                          <td className="py-3 px-4">{test.patient}</td>
                          <td className="py-3 px-4">{test.test}</td>
                          <td className="py-3 px-4">{test.lab}</td>
                          <td className="py-3 px-4">{test.date}</td>
                          <td className="py-3 px-4">
                            <Badge
                              variant="outline"
                              className={
                                test.status === "Completed"
                                  ? "bg-green-100 text-green-800 border-0"
                                  : test.status === "Scheduled"
                                    ? "bg-blue-100 text-blue-800 border-0"
                                    : "bg-amber-100 text-amber-800 border-0"
                              }
                            >
                              {test.status}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Payments Tab */}
          <TabsContent value="payments" className="space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Payment Management</h2>
              <Button asChild>
                <Link href="/dashboard/admin/payments">
                  <CreditCard className="mr-2 h-4 w-4" />
                  View All Transactions
                </Link>
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Revenue Chart */}
              <Card className="col-span-1">
                <CardHeader>
                  <CardTitle>Revenue Trends</CardTitle>
                  <CardDescription>Monthly revenue analysis</CardDescription>
                </CardHeader>
                <CardContent className="h-[300px]">
                  <RevenueChart />
                </CardContent>
              </Card>

              {/* Payment Stats */}
              <Card className="col-span-1">
                <CardHeader>
                  <CardTitle>Payment Statistics</CardTitle>
                  <CardDescription>Overview of payment methods and status</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h3 className="text-sm font-medium mb-2">Payment Methods</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center">
                          <div className="w-3 h-3 rounded-full bg-blue-500 mr-2"></div>
                          <span className="text-sm">Credit Card</span>
                        </div>
                        <span className="text-sm font-medium">68%</span>
                      </div>
                      <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 rounded-full" style={{ width: "68%" }}></div>
                      </div>
                    </div>
                    <div className="space-y-2 mt-2">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center">
                          <div className="w-3 h-3 rounded-full bg-green-500 mr-2"></div>
                          <span className="text-sm">Bank Transfer</span>
                        </div>
                        <span className="text-sm font-medium">22%</span>
                      </div>
                      <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-green-500 rounded-full" style={{ width: "22%" }}></div>
                      </div>
                    </div>
                    <div className="space-y-2 mt-2">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center">
                          <div className="w-3 h-3 rounded-full bg-amber-500 mr-2"></div>
                          <span className="text-sm">Digital Wallet</span>
                        </div>
                        <span className="text-sm font-medium">10%</span>
                      </div>
                      <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                        <div className="h-full bg-amber-500 rounded-full" style={{ width: "10%" }}></div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-medium mb-2">Payment Status</h3>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="bg-green-50 p-4 rounded-lg text-center">
                        <div className="text-green-600 font-bold text-xl">92%</div>
                        <div className="text-sm text-muted-foreground">Successful</div>
                      </div>
                      <div className="bg-amber-50 p-4 rounded-lg text-center">
                        <div className="text-amber-600 font-bold text-xl">5%</div>
                        <div className="text-sm text-muted-foreground">Pending</div>
                      </div>
                      <div className="bg-red-50 p-4 rounded-lg text-center">
                        <div className="text-red-600 font-bold text-xl">3%</div>
                        <div className="text-sm text-muted-foreground">Failed</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Transactions */}
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Recent Transactions</CardTitle>
                  <CardDescription>Latest payment activities</CardDescription>
                </div>
                <Button variant="ghost" size="sm" className="gap-1 text-xs">
                  View All <ChevronRight className="h-3 w-3" />
                </Button>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4 font-medium">Transaction ID</th>
                        <th className="text-left py-3 px-4 font-medium">Patient</th>
                        <th className="text-left py-3 px-4 font-medium">Amount</th>
                        <th className="text-left py-3 px-4 font-medium">Date</th>
                        <th className="text-left py-3 px-4 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[
                        {
                          id: "TRX-12345",
                          patient: "John Doe",
                          amount: "$120.00",
                          date: "2023-11-15",
                          status: "Completed",
                        },
                        {
                          id: "TRX-12346",
                          patient: "Jane Smith",
                          amount: "$85.50",
                          date: "2023-11-14",
                          status: "Pending",
                        },
                        {
                          id: "TRX-12347",
                          patient: "Alice Johnson",
                          amount: "$65.00",
                          date: "2023-11-14",
                          status: "Completed",
                        },
                        {
                          id: "TRX-12348",
                          patient: "Bob Wilson",
                          amount: "$150.00",
                          date: "2023-11-13",
                          status: "Failed",
                        },
                      ].map((transaction, index) => (
                        <tr key={index} className="border-b">
                          <td className="py-3 px-4 font-mono text-sm">{transaction.id}</td>
                          <td className="py-3 px-4">{transaction.patient}</td>
                          <td className="py-3 px-4 font-medium">{transaction.amount}</td>
                          <td className="py-3 px-4">{transaction.date}</td>
                          <td className="py-3 px-4">
                            <Badge
                              variant="outline"
                              className={
                                transaction.status === "Completed"
                                  ? "bg-green-100 text-green-800 border-0"
                                  : transaction.status === "Pending"
                                    ? "bg-amber-100 text-amber-800 border-0"
                                    : "bg-red-100 text-red-800 border-0"
                              }
                            >
                              {transaction.status}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  )
}

