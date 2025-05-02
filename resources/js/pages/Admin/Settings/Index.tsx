import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import AdminLayout from '@/layouts/admin-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { 
  UserPlus, 
  UserMinus, 
  Settings, 
  Shield, 
  Bell, 
  Database, 
  RefreshCw,
  KeyIcon,
  TrashIcon,
  ServerIcon
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { MoreHorizontal } from 'lucide-react';
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbSeparator } from '@/components/ui/breadcrumb';
import { toast } from 'sonner';

interface AdminUser {
  id: number;
  name: string;
  email: string;
  created_at: string;
}

interface SystemSettings {
  site_name: string;
  support_email: string;
  maintenance_mode: boolean;
}

interface Props {
  admins: AdminUser[];
  settings: SystemSettings;
}

export default function SettingsPage({ admins, settings }: Props) {
  const [activeTab, setActiveTab] = useState('general');
  const [generalSettings, setGeneralSettings] = useState(settings);
  const [securitySettings, setSecuritySettings] = useState({
    enable_2fa: false,
    password_expiry_days: 90,
    login_attempts: 5,
  });
  const [notificationSettings, setNotificationSettings] = useState({
    email_notifications: true,
    push_notifications: true,
    notification_types: ['system', 'user', 'lab', 'appointment', 'payment'],
  });
  const [newAdmin, setNewAdmin] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleGeneralSettingsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // In a real application, we would send a request to the server here
    setTimeout(() => {
      setIsSubmitting(false);
      toast.success('General settings have been updated.');
    }, 1000);
  };

  const handleSecuritySettingsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // In a real application, we would send a request to the server here
    setTimeout(() => {
      setIsSubmitting(false);
      toast.success('Security settings have been updated.');
    }, 1000);
  };

  const handleNotificationSettingsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // In a real application, we would send a request to the server here
    setTimeout(() => {
      setIsSubmitting(false);
      toast.success('Notification settings have been updated.');
    }, 1000);
  };

  const handleAddAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // In a real application, we would send a request to the server here
    setTimeout(() => {
      setIsSubmitting(false);
      toast.success(`Admin ${newAdmin.name} has been added.`);
      
      setNewAdmin({
        name: '',
        email: '',
        password: '',
      });
    }, 1000);
  };

  const handleRemoveAdmin = (admin: AdminUser) => {
    setIsSubmitting(true);
    
    // In a real application, we would send a request to the server here
    setTimeout(() => {
      setIsSubmitting(false);
      toast.success(`Admin ${admin.name} has been removed.`);
    }, 1000);
  };

  const handleToggleMaintenance = () => {
    setIsSubmitting(true);
    
    // In a real application, we would send a request to the server here
    const newMode = !generalSettings.maintenance_mode;
    
    setTimeout(() => {
      setGeneralSettings({
        ...generalSettings,
        maintenance_mode: newMode,
      });
      
      setIsSubmitting(false);
      toast.success(`Maintenance mode has been ${newMode ? 'enabled' : 'disabled'}.`);
    }, 1000);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    }).format(date);
  };

  return (
    <AdminLayout>
      <Head title="Admin Settings" />
      
      <div className="container mx-auto py-6">
        <Breadcrumb className="mb-6">
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href="/admin/dashboard">Dashboard</BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink href="/admin/settings">Settings</BreadcrumbLink>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">System Settings</h1>
          <Button 
            variant={generalSettings.maintenance_mode ? "destructive" : "outline"} 
            onClick={handleToggleMaintenance}
            disabled={isSubmitting}
          >
            <ServerIcon className="mr-2 h-4 w-4" />
            {generalSettings.maintenance_mode ? "Disable Maintenance Mode" : "Enable Maintenance Mode"}
          </Button>
        </div>
        
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid grid-cols-5 w-full mb-8">
            <TabsTrigger value="general">
              <Settings className="mr-2 h-4 w-4" />
              General
            </TabsTrigger>
            <TabsTrigger value="security">
              <Shield className="mr-2 h-4 w-4" />
              Security
            </TabsTrigger>
            <TabsTrigger value="notifications">
              <Bell className="mr-2 h-4 w-4" />
              Notifications
            </TabsTrigger>
            <TabsTrigger value="admins">
              <UserPlus className="mr-2 h-4 w-4" />
              Admins
            </TabsTrigger>
            <TabsTrigger value="system">
              <Database className="mr-2 h-4 w-4" />
              System
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="general">
            <Card>
              <CardHeader>
                <CardTitle>General Settings</CardTitle>
                <CardDescription>Manage the general settings of your application.</CardDescription>
              </CardHeader>
              <form onSubmit={handleGeneralSettingsSubmit}>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="site_name">Site Name</Label>
                    <Input 
                      id="site_name" 
                      value={generalSettings.site_name} 
                      onChange={(e) => setGeneralSettings({ ...generalSettings, site_name: e.target.value })} 
                      placeholder="Enter site name" 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="support_email">Support Email</Label>
                    <Input 
                      id="support_email" 
                      type="email" 
                      value={generalSettings.support_email} 
                      onChange={(e) => setGeneralSettings({ ...generalSettings, support_email: e.target.value })} 
                      placeholder="Enter support email" 
                    />
                  </div>
                </CardContent>
                <CardFooter>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting && <RefreshCw className="mr-2 h-4 w-4 animate-spin" />}
                    Save Changes
                  </Button>
                </CardFooter>
              </form>
            </Card>
          </TabsContent>
          
          <TabsContent value="security">
            <Card>
              <CardHeader>
                <CardTitle>Security Settings</CardTitle>
                <CardDescription>Configure security settings for your application.</CardDescription>
              </CardHeader>
              <form onSubmit={handleSecuritySettingsSubmit}>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="enable_2fa">Two-Factor Authentication</Label>
                      <p className="text-sm text-muted-foreground">
                        Enable two-factor authentication for all users
                      </p>
                    </div>
                    <Switch 
                      id="enable_2fa" 
                      checked={securitySettings.enable_2fa} 
                      onCheckedChange={(checked) => setSecuritySettings({ ...securitySettings, enable_2fa: checked })} 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password_expiry_days">Password Expiry (Days)</Label>
                    <Input 
                      id="password_expiry_days" 
                      type="number" 
                      min="0"
                      max="365"
                      value={securitySettings.password_expiry_days} 
                      onChange={(e) => setSecuritySettings({ ...securitySettings, password_expiry_days: parseInt(e.target.value) })} 
                    />
                    <p className="text-sm text-muted-foreground">
                      Number of days before users need to change their password (0 for never)
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="login_attempts">Max Login Attempts</Label>
                    <Input 
                      id="login_attempts" 
                      type="number" 
                      min="1"
                      max="10"
                      value={securitySettings.login_attempts} 
                      onChange={(e) => setSecuritySettings({ ...securitySettings, login_attempts: parseInt(e.target.value) })} 
                    />
                    <p className="text-sm text-muted-foreground">
                      Maximum number of failed login attempts before account lockout
                    </p>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting && <RefreshCw className="mr-2 h-4 w-4 animate-spin" />}
                    Save Changes
                  </Button>
                </CardFooter>
              </form>
            </Card>
          </TabsContent>
          
          <TabsContent value="notifications">
            <Card>
              <CardHeader>
                <CardTitle>Notification Settings</CardTitle>
                <CardDescription>Configure how notifications are sent to users.</CardDescription>
              </CardHeader>
              <form onSubmit={handleNotificationSettingsSubmit}>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="email_notifications">Email Notifications</Label>
                      <p className="text-sm text-muted-foreground">
                        Send notifications via email
                      </p>
                    </div>
                    <Switch 
                      id="email_notifications" 
                      checked={notificationSettings.email_notifications} 
                      onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, email_notifications: checked })} 
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label htmlFor="push_notifications">Push Notifications</Label>
                      <p className="text-sm text-muted-foreground">
                        Send push notifications to users
                      </p>
                    </div>
                    <Switch 
                      id="push_notifications" 
                      checked={notificationSettings.push_notifications} 
                      onCheckedChange={(checked) => setNotificationSettings({ ...notificationSettings, push_notifications: checked })} 
                    />
                  </div>
                  <div>
                    <Label>Notification Types</Label>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {['system', 'user', 'lab', 'appointment', 'payment'].map((type) => (
                        <Badge 
                          key={type} 
                          variant={notificationSettings.notification_types.includes(type) ? "default" : "outline"}
                          className="cursor-pointer"
                          onClick={() => {
                            const types = notificationSettings.notification_types.includes(type)
                              ? notificationSettings.notification_types.filter(t => t !== type)
                              : [...notificationSettings.notification_types, type];
                            
                            setNotificationSettings({ ...notificationSettings, notification_types: types });
                          }}
                        >
                          {type.charAt(0).toUpperCase() + type.slice(1)}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting && <RefreshCw className="mr-2 h-4 w-4 animate-spin" />}
                    Save Changes
                  </Button>
                </CardFooter>
              </form>
            </Card>
          </TabsContent>
          
          <TabsContent value="admins">
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Admin Users</CardTitle>
                  <CardDescription>Manage the administrators of your application.</CardDescription>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Created</TableHead>
                        <TableHead className="w-10"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {admins.map((admin) => (
                        <TableRow key={admin.id}>
                          <TableCell>{admin.name}</TableCell>
                          <TableCell>{admin.email}</TableCell>
                          <TableCell>{formatDate(admin.created_at)}</TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => handleRemoveAdmin(admin)}>
                                  <UserMinus className="mr-2 h-4 w-4" />
                                  Remove Admin
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>Add Admin</CardTitle>
                  <CardDescription>Add a new administrator to the system.</CardDescription>
                </CardHeader>
                <form onSubmit={handleAddAdmin}>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Name</Label>
                      <Input 
                        id="name" 
                        value={newAdmin.name} 
                        onChange={(e) => setNewAdmin({ ...newAdmin, name: e.target.value })} 
                        placeholder="Enter name" 
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input 
                        id="email" 
                        type="email" 
                        value={newAdmin.email} 
                        onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })} 
                        placeholder="Enter email" 
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="password">Password</Label>
                      <Input 
                        id="password" 
                        type="password" 
                        value={newAdmin.password} 
                        onChange={(e) => setNewAdmin({ ...newAdmin, password: e.target.value })} 
                        placeholder="Enter password" 
                        required
                      />
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button type="submit" disabled={isSubmitting}>
                      {isSubmitting && <RefreshCw className="mr-2 h-4 w-4 animate-spin" />}
                      Add Admin
                    </Button>
                  </CardFooter>
                </form>
              </Card>
            </div>
          </TabsContent>
          
          <TabsContent value="system">
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>System Tools</CardTitle>
                  <CardDescription>Manage your application system.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <h3 className="text-lg font-medium">Data Export</h3>
                    <p className="text-sm text-muted-foreground">
                      Export your system data for backup purposes.
                    </p>
                    <div className="flex gap-2">
                      <Button variant="outline" onClick={() =>  toast.success("Your data export has started and will be available shortly.")}>
                        <Database className="mr-2 h-4 w-4" />
                        Export All Data
                      </Button>
                      <Button variant="outline" onClick={() => toast.success("Your user data export has started and will be available shortly.")}>
                        <UserPlus className="mr-2 h-4 w-4" />
                        Export Users
                      </Button>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <h3 className="text-lg font-medium">Cache Management</h3>
                    <p className="text-sm text-muted-foreground">
                      Manage your application cache.
                    </p>
                    <div className="flex gap-2">
                      <Button variant="outline" onClick={() => toast.success("Application cache has been cleared successfully.")}>
                        <RefreshCw className="mr-2 h-4 w-4" />
                        Clear Cache
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="border-destructive">
                <CardHeader>
                  <CardTitle className="text-destructive">Danger Zone</CardTitle>
                  <CardDescription>
                    These actions are destructive and should be used with caution.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <h3 className="text-lg font-medium">Reset Application</h3>
                    <p className="text-sm text-muted-foreground">
                      Reset the application to its default state. This will delete all data.
                    </p>
                    <Button 
                      variant="destructive" 
                      onClick={() => toast.warning("This action would reset your application in a production environment.")}
                    >
                      <TrashIcon className="mr-2 h-4 w-4" />
                      Reset Application
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
} 