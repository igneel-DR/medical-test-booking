"use client"

import type React from "react"

import { useState } from "react"
import { Save, Upload, AlertTriangle } from "lucide-react"
import MainLayout from "@/layouts/main-layout"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"

export default function LaboratorySettingsPage() {
  const [settings, setSettings] = useState({
    labName: "LifeCare Diagnostics",
    address: "123 Medical Ave, Healthcare City, HC 12345",
    phone: "+1 (555) 123-4567",
    email: "info@lifecarediagnostics.com",
    website: "www.lifecarediagnostics.com",
    operatingHours: "Monday - Friday: 8:00 AM - 6:00 PM\nSaturday: 9:00 AM - 2:00 PM\nSunday: Closed",
    logo: "/placeholder.svg?height=100&width=100&text=LC",
    notificationsEnabled: true,
    emailNotifications: true,
    smsNotifications: false,
    resultDeliveryMethod: "email",
    autoReminderEnabled: true,
    reminderTime: "24",
    darkModeEnabled: false,
    language: "english",
    currency: "usd",
    dateFormat: "mm/dd/yyyy",
    timeFormat: "12h",
    availableTests: [
      { id: "CBC", name: "Complete Blood Count (CBC)", price: 50, enabled: true },
      { id: "LIPID", name: "Lipid Profile", price: 75, enabled: true },
      { id: "THYROID", name: "Thyroid Function Test", price: 85, enabled: true },
      { id: "GLUCOSE", name: "Glucose Test", price: 40, enabled: true },
      { id: "LIVER", name: "Liver Function Test", price: 90, enabled: true },
      { id: "KIDNEY", name: "Kidney Function Test", price: 95, enabled: true },
      { id: "ELECTROLYTE", name: "Electrolyte Panel", price: 60, enabled: false },
      { id: "VITAMIN", name: "Vitamin D Test", price: 70, enabled: true },
    ],
    staff: [
      {
        id: 1,
        name: "Dr. Sarah Johnson",
        role: "Lab Director",
        email: "sarah.johnson@lifecarediagnostics.com",
        status: "active",
      },
      {
        id: 2,
        name: "Michael Chen",
        role: "Lab Technician",
        email: "michael.chen@lifecarediagnostics.com",
        status: "active",
      },
      {
        id: 3,
        name: "Emily Rodriguez",
        role: "Phlebotomist",
        email: "emily.rodriguez@lifecarediagnostics.com",
        status: "active",
      },
      {
        id: 4,
        name: "Robert Williams",
        role: "Lab Assistant",
        email: "robert.williams@lifecarediagnostics.com",
        status: "inactive",
      },
    ],
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setSettings((prev) => ({ ...prev, [name]: value }))
  }

  const handleSwitchChange = (name: string) => (checked: boolean) => {
    setSettings((prev) => ({ ...prev, [name]: checked }))
  }

  const handleSelectChange = (name: string) => (value: string) => {
    setSettings((prev) => ({ ...prev, [name]: value }))
  }

  const handleTestToggle = (testId: string) => (checked: boolean) => {
    setSettings((prev) => ({
      ...prev,
      availableTests: prev.availableTests.map((test) => (test.id === testId ? { ...test, enabled: checked } : test)),
    }))
  }

  const handleTestPriceChange = (testId: string, price: string) => {
    const numericPrice = Number.parseFloat(price)
    if (isNaN(numericPrice)) return

    setSettings((prev) => ({
      ...prev,
      availableTests: prev.availableTests.map((test) => (test.id === testId ? { ...test, price: numericPrice } : test)),
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Here you would typically send the updated settings to your API
    console.log("Submitting updated settings:", settings)
    // Show success message or handle errors
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Laboratory Settings</h1>
          <p className="text-muted-foreground mt-1">Manage your laboratory's information and preferences</p>
        </div>

        <Tabs defaultValue="general" className="w-full">
          <TabsList className="grid w-full grid-cols-1 md:grid-cols-4 h-auto">
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="tests">Test Management</TabsTrigger>
            <TabsTrigger value="staff">Staff & Access</TabsTrigger>
            <TabsTrigger value="preferences">Preferences</TabsTrigger>
          </TabsList>

          <TabsContent value="general" className="space-y-6 mt-6">
            <form onSubmit={handleSubmit}>
              <Card>
                <CardHeader>
                  <CardTitle>Laboratory Profile</CardTitle>
                  <CardDescription>Update your laboratory's basic information</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex flex-col md:flex-row gap-6">
                    <div className="flex flex-col items-center space-y-3">
                      <Avatar className="h-24 w-24">
                        <AvatarImage src={settings.logo} alt={settings.labName} />
                        <AvatarFallback>LC</AvatarFallback>
                      </Avatar>
                      <Button variant="outline" size="sm">
                        <Upload className="mr-2 h-4 w-4" />
                        Upload Logo
                      </Button>
                    </div>
                    <div className="flex-1 space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="labName">Laboratory Name</Label>
                        <Input id="labName" name="labName" value={settings.labName} onChange={handleInputChange} />
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label htmlFor="phone">Phone</Label>
                          <Input id="phone" name="phone" value={settings.phone} onChange={handleInputChange} />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="email">Email</Label>
                          <Input
                            id="email"
                            name="email"
                            type="email"
                            value={settings.email}
                            onChange={handleInputChange}
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="website">Website</Label>
                        <Input id="website" name="website" value={settings.website} onChange={handleInputChange} />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address">Address</Label>
                    <Textarea
                      id="address"
                      name="address"
                      value={settings.address}
                      onChange={handleInputChange}
                      rows={2}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="operatingHours">Operating Hours</Label>
                    <Textarea
                      id="operatingHours"
                      name="operatingHours"
                      value={settings.operatingHours}
                      onChange={handleInputChange}
                      rows={3}
                    />
                  </div>
                </CardContent>
                <CardFooter>
                  <Button type="submit">
                    <Save className="mr-2 h-4 w-4" />
                    Save Changes
                  </Button>
                </CardFooter>
              </Card>
            </form>
          </TabsContent>

          <TabsContent value="tests" className="space-y-6 mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Test Management</CardTitle>
                <CardDescription>Manage available tests and pricing</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="rounded-md border">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b bg-muted/50">
                          <th className="h-10 px-4 text-left align-middle font-medium">Test Name</th>
                          <th className="h-10 px-4 text-left align-middle font-medium">Price ($)</th>
                          <th className="h-10 px-4 text-right align-middle font-medium">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {settings.availableTests.map((test) => (
                          <tr key={test.id} className="border-b">
                            <td className="p-4 align-middle">{test.name}</td>
                            <td className="p-4 align-middle">
                              <Input
                                type="number"
                                value={test.price}
                                onChange={(e) => handleTestPriceChange(test.id, e.target.value)}
                                className="w-24 h-8"
                              />
                            </td>
                            <td className="p-4 align-middle text-right">
                              <div className="flex items-center justify-end space-x-2">
                                <Switch checked={test.enabled} onCheckedChange={handleTestToggle(test.id)} />
                                <Badge variant={test.enabled ? "success" : "outline"}>
                                  {test.enabled ? "Active" : "Inactive"}
                                </Badge>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <Button variant="outline">
                    <Upload className="mr-2 h-4 w-4" />
                    Add New Test
                  </Button>
                </div>
              </CardContent>
              <CardFooter>
                <Button>
                  <Save className="mr-2 h-4 w-4" />
                  Save Changes
                </Button>
              </CardFooter>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Result Delivery</CardTitle>
                <CardDescription>Configure how test results are delivered to patients and doctors</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="resultDeliveryMethod">Primary Delivery Method</Label>
                  <Select
                    value={settings.resultDeliveryMethod}
                    onValueChange={handleSelectChange("resultDeliveryMethod")}
                  >
                    <SelectTrigger id="resultDeliveryMethod">
                      <SelectValue placeholder="Select delivery method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="email">Email</SelectItem>
                      <SelectItem value="sms">SMS</SelectItem>
                      <SelectItem value="portal">Patient Portal</SelectItem>
                      <SelectItem value="print">Print Only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="autoReminderEnabled"
                    checked={settings.autoReminderEnabled}
                    onCheckedChange={handleSwitchChange("autoReminderEnabled")}
                  />
                  <Label htmlFor="autoReminderEnabled">Send automatic reminders for test results</Label>
                </div>

                {settings.autoReminderEnabled && (
                  <div className="space-y-2 pl-6">
                    <Label htmlFor="reminderTime">Reminder Time (hours before appointment)</Label>
                    <Select value={settings.reminderTime} onValueChange={handleSelectChange("reminderTime")}>
                      <SelectTrigger id="reminderTime">
                        <SelectValue placeholder="Select reminder time" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="2">2 hours</SelectItem>
                        <SelectItem value="12">12 hours</SelectItem>
                        <SelectItem value="24">24 hours</SelectItem>
                        <SelectItem value="48">48 hours</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </CardContent>
              <CardFooter>
                <Button>
                  <Save className="mr-2 h-4 w-4" />
                  Save Changes
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>

          <TabsContent value="staff" className="space-y-6 mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Staff Management</CardTitle>
                <CardDescription>Manage laboratory staff and access permissions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="rounded-md border">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b bg-muted/50">
                          <th className="h-10 px-4 text-left align-middle font-medium">Name</th>
                          <th className="h-10 px-4 text-left align-middle font-medium">Role</th>
                          <th className="h-10 px-4 text-left align-middle font-medium">Email</th>
                          <th className="h-10 px-4 text-right align-middle font-medium">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {settings.staff.map((person) => (
                          <tr key={person.id} className="border-b">
                            <td className="p-4 align-middle">
                              <div className="flex items-center gap-3">
                                <Avatar className="h-8 w-8">
                                  <AvatarImage
                                    src={`/placeholder.svg?height=32&width=32&text=${person.name.charAt(0)}`}
                                    alt={person.name}
                                  />
                                  <AvatarFallback>{person.name.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <span>{person.name}</span>
                              </div>
                            </td>
                            <td className="p-4 align-middle">{person.role}</td>
                            <td className="p-4 align-middle">{person.email}</td>
                            <td className="p-4 align-middle text-right">
                              <Badge variant={person.status === "active" ? "success" : "outline"}>
                                {person.status === "active" ? "Active" : "Inactive"}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <Button variant="outline">
                    <Upload className="mr-2 h-4 w-4" />
                    Add Staff Member
                  </Button>
                </div>
              </CardContent>
              <CardFooter>
                <Button>
                  <Save className="mr-2 h-4 w-4" />
                  Save Changes
                </Button>
              </CardFooter>
            </Card>

            <Alert variant="warning">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Access Control</AlertTitle>
              <AlertDescription>
                Staff access permissions are managed by your system administrator. Contact them to modify role-based
                permissions.
              </AlertDescription>
            </Alert>
          </TabsContent>

          <TabsContent value="preferences" className="space-y-6 mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Notifications</CardTitle>
                <CardDescription>Configure your notification preferences</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Switch
                    id="notificationsEnabled"
                    checked={settings.notificationsEnabled}
                    onCheckedChange={handleSwitchChange("notificationsEnabled")}
                  />
                  <Label htmlFor="notificationsEnabled">Enable notifications</Label>
                </div>

                {settings.notificationsEnabled && (
                  <div className="space-y-3 pl-6">
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="emailNotifications"
                        checked={settings.emailNotifications}
                        onCheckedChange={handleSwitchChange("emailNotifications")}
                      />
                      <Label htmlFor="emailNotifications">Email notifications</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        id="smsNotifications"
                        checked={settings.smsNotifications}
                        onCheckedChange={handleSwitchChange("smsNotifications")}
                      />
                      <Label htmlFor="smsNotifications">SMS notifications</Label>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>System Preferences</CardTitle>
                <CardDescription>Customize your system settings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="language">Language</Label>
                    <Select value={settings.language} onValueChange={handleSelectChange("language")}>
                      <SelectTrigger id="language">
                        <SelectValue placeholder="Select language" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="english">English</SelectItem>
                        <SelectItem value="spanish">Spanish</SelectItem>
                        <SelectItem value="french">French</SelectItem>
                        <SelectItem value="german">German</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="currency">Currency</Label>
                    <Select value={settings.currency} onValueChange={handleSelectChange("currency")}>
                      <SelectTrigger id="currency">
                        <SelectValue placeholder="Select currency" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="usd">USD ($)</SelectItem>
                        <SelectItem value="eur">EUR (€)</SelectItem>
                        <SelectItem value="gbp">GBP (£)</SelectItem>
                        <SelectItem value="cad">CAD (C$)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="dateFormat">Date Format</Label>
                    <Select value={settings.dateFormat} onValueChange={handleSelectChange("dateFormat")}>
                      <SelectTrigger id="dateFormat">
                        <SelectValue placeholder="Select date format" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="mm/dd/yyyy">MM/DD/YYYY</SelectItem>
                        <SelectItem value="dd/mm/yyyy">DD/MM/YYYY</SelectItem>
                        <SelectItem value="yyyy-mm-dd">YYYY-MM-DD</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="timeFormat">Time Format</Label>
                    <Select value={settings.timeFormat} onValueChange={handleSelectChange("timeFormat")}>
                      <SelectTrigger id="timeFormat">
                        <SelectValue placeholder="Select time format" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="12h">12-hour (AM/PM)</SelectItem>
                        <SelectItem value="24h">24-hour</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Switch
                    id="darkModeEnabled"
                    checked={settings.darkModeEnabled}
                    onCheckedChange={handleSwitchChange("darkModeEnabled")}
                  />
                  <Label htmlFor="darkModeEnabled">Enable dark mode</Label>
                </div>
              </CardContent>
              <CardFooter>
                <Button>
                  <Save className="mr-2 h-4 w-4" />
                  Save Changes
                </Button>
              </CardFooter>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  )
}

