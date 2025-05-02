"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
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
import axios from "axios"
import { router } from '@inertiajs/react'
import { toast } from "sonner"

interface Laboratory {
  id?: number;
  name?: string;
  address?: string;
  status?: string;
  image?: string;
  testCategories?: string;
  testsAvailable?: number;
  totalTests?: number;
  appointmentsToday?: number;
  staffCount?: number;
  rating?: number;
  lastUpdated?: string;
}

interface TestType {
  id: number;
  name: string;
  description: string;
  price: number;
  enabled: boolean;
  basePrice: number;
  is_active: boolean;
  systemActive: boolean;
}

interface LaboratorySettingsProps {
  laboratory: Laboratory | null;
}

export default function LaboratorySettingsPage({ laboratory }: LaboratorySettingsProps) {
  const [settings, setSettings] = useState({
    labName: laboratory?.name || "Your Laboratory",
    address: laboratory?.address || "",
    status: laboratory?.status || "inactive",
    operatingHours: "",
    logo: laboratory?.image || "https://ui-avatars.com/api/?name=Lab&size=100&background=0D8ABC&color=fff",
    testCategories: laboratory?.testCategories || "",
    phone: "+1 (555) 123-4567",
    email: "info@yourlaboratory.com",
    website: "www.yourlaboratory.com",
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
    availableTests: [] as TestType[],
  })

  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [unsavedTestChanges, setUnsavedTestChanges] = useState(false);

  // Fetch working hours
  useEffect(() => {
    if (laboratory?.id) {
      axios.get(`/api/laboratories/${laboratory.id}/working-hours`)
        .then(response => {
          const workingHours = response.data?.hours || "";
          setSettings(prev => ({ ...prev, operatingHours: workingHours }));
        })
        .catch(error => {
          console.error("Error fetching working hours:", error);
        });
    }
  }, [laboratory]);

  // Fetch test types
  useEffect(() => {
    const fetchTestTypes = async () => {
      try {
        const response = await axios.get('/api/test-types');
        setSettings(prev => ({
          ...prev,
          availableTests: response.data
        }));
      } catch (error) {
        console.error('Error fetching test types:', error);
        toast.error('Failed to load test types');
      }
    };

    fetchTestTypes();
  }, []);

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

  const handleTestToggle = (testId: string | number) => (checked: boolean) => {
    setSettings((prev) => ({
      ...prev,
      availableTests: prev.availableTests.map((test) => (
        test.id === testId ? { ...test, enabled: checked } : test
      )),
    }));
    setUnsavedTestChanges(true);
  }

  const handleTestActiveToggle = (testId: string | number) => (checked: boolean) => {
    setSettings((prev) => ({
      ...prev,
      availableTests: prev.availableTests.map((test) => (
        test.id === testId ? { ...test, is_active: checked } : test
      )),
    }));
    setUnsavedTestChanges(true);
  }

  const handleTestPriceChange = (testId: string | number, price: string) => {
    const numericPrice = parseFloat(price) || 0
    setSettings((prev) => ({
      ...prev,
      availableTests: prev.availableTests.map((test) => (
        test.id === testId ? { ...test, price: numericPrice } : test
      )),
    }));
    setUnsavedTestChanges(true);
  }

  const handleSaveTests = async () => {
    try {
      // Format the data for the API
      const testsToSave = settings.availableTests.map(test => ({
        id: test.id,
        price: test.price,
        enabled: test.enabled,
        is_active: test.enabled ? test.is_active : true // Only send is_active if test is enabled
      }));

      const response = await axios.post('/api/laboratory/tests', {
        tests: testsToSave
      });

      toast.success('Test settings saved successfully');
      setUnsavedTestChanges(false);
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.data?.errors) {
        toast.error('Validation failed: ' + Object.values(error.response.data.errors).flat().join(', '));
      } else if (axios.isAxiosError(error) && error.response?.data?.message) {
        toast.error(error.response.data.message);
      } else {
        toast.error('Failed to save test settings');
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    const formData = {
      name: settings.labName,
      address: settings.address,
      status: settings.status,
      image: settings.logo,
      testCategories: settings.testCategories,
      operatingHours: settings.operatingHours
    }
    
    router.post('/laboratory/settings', formData, {
      onSuccess: () => {
        toast.success('Laboratory settings updated successfully');
      },
      onError: (errors) => {
        toast.error('Error updating laboratory settings');
        console.error(errors);
      }
    });
  }

  const handleLogoClick = (e: React.MouseEvent) => {
    e.preventDefault()
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Only accept image files
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }

    setUploading(true);
    
    const formData = new FormData();
    formData.append('image', file);
    
    try {
      const response = await axios.post('/api/upload-image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      if (response.data.url) {
        setSettings(prev => ({
          ...prev,
          logo: response.data.url
        }));
        toast.success('Logo uploaded successfully');
      }
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error('Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Laboratory Settings</h1>
          <p className="text-muted-foreground mt-1">Manage your laboratory's information and preferences</p>
        </div>

        {!laboratory && (
          <Alert variant="destructive" className="mb-6">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>No Laboratory Found</AlertTitle>
            <AlertDescription>
              You don't have a laboratory linked to your account yet. Please contact an administrator if this is a mistake.
            </AlertDescription>
          </Alert>
        )}

        <Tabs defaultValue="general" className="w-full">
          <TabsList className="grid w-full grid-cols-1 md:grid-cols-4 h-auto">
            <TabsTrigger value="general">General</TabsTrigger>
            <TabsTrigger value="tests">Test Management</TabsTrigger>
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
                        <AvatarFallback>{settings.labName?.substring(0, 2) || "LA"}</AvatarFallback>
                      </Avatar>
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        className="hidden"
                        accept="image/*"
                      />
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={handleLogoClick}
                        disabled={uploading}
                      >
                        {uploading ? (
                          <span className="flex items-center">
                            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Uploading...
                          </span>
                        ) : (
                          <>
                            <Upload className="mr-2 h-4 w-4" />
                            Upload Logo
                          </>
                        )}
                      </Button>
                    </div>
                    <div className="flex-1 space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="labName">Laboratory Name</Label>
                        <Input id="labName" name="labName" value={settings.labName} onChange={handleInputChange} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="status">Status</Label>
                        <Select value={settings.status} onValueChange={handleSelectChange("status")}>
                          <SelectTrigger id="status">
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="active">Active</SelectItem>
                            <SelectItem value="inactive">Inactive</SelectItem>
                            <SelectItem value="pending">Pending</SelectItem>
                          </SelectContent>
                        </Select>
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
                  
                  <div className="space-y-2">
                    <Label htmlFor="testCategories">Test Categories</Label>
                    <Input
                      id="testCategories"
                      name="testCategories"
                      value={settings.testCategories}
                      onChange={handleInputChange}
                      placeholder="Blood,Urine,Imaging,Genetic,Pathology,Specialized,Rapid Tests"
                    />
                    <p className="text-sm text-muted-foreground">Separate categories with commas</p>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button type="submit" disabled={uploading}>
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
                <CardDescription>Manage the tests your laboratory offers</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {unsavedTestChanges && (
                    <Alert className="mb-4">
                      <AlertTriangle className="h-4 w-4" />
                      <AlertTitle>Unsaved Changes</AlertTitle>
                      <AlertDescription>
                        You have unsaved changes. Click "Save Changes" to apply them.
                      </AlertDescription>
                    </Alert>
                  )}
                  <div className="rounded-md border">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b bg-muted/50">
                          <th className="h-10 px-4 text-left align-middle font-medium">Test Name</th>
                          <th className="h-10 px-4 text-left align-middle font-medium">Price ($)</th>
                          <th className="h-10 px-4 text-right align-middle font-medium">Availability</th>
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
                                disabled={!test.enabled}
                              />
                            </td>
                            <td className="p-4 align-middle text-right">
                              <div className="flex items-center justify-end space-x-2">
                                <Switch checked={test.enabled} onCheckedChange={handleTestToggle(test.id)} />
                                <Badge variant={test.enabled ? "success" : "outline"}>
                                  {test.enabled ? "Offered" : "Not Offered"}
                                </Badge>
                              </div>
                            </td>
                            <td className="p-4 align-middle text-right">
                              <div className="flex items-center justify-end space-x-2">
                                <Switch 
                                  checked={test.is_active} 
                                  onCheckedChange={handleTestActiveToggle(test.id)}
                                  disabled={!test.enabled}
                                />
                                <Badge variant={test.is_active ? "success" : "destructive"}>
                                  {test.is_active ? "Active" : "Inactive"}
                                </Badge>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </CardContent>
              <CardFooter>
                <Button onClick={handleSaveTests} disabled={!unsavedTestChanges}>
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
