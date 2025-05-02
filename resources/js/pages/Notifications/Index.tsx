import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import MainLayout from '@/layouts/main-layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckIcon, Bell, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import axios from 'axios';
import { toast } from 'sonner';
import { PaginationWithInfo } from '@/components/ui/pagination-with-info';

interface Notification {
  id: string;
  type: string;
  notifiable_type: string;
  notifiable_id: number;
  data: {
    title: string;
    description: string;
    time?: string;
  };
  read_at: string | null;
  created_at: string;
}

interface NotificationsProps {
  notifications: {
    data: Notification[];
    links: any[];
    total: number;
    per_page: number;
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
  };
}

export default function NotificationsIndex({ notifications }: NotificationsProps) {
  const [loading, setLoading] = useState<{ [key: string]: boolean }>({});
  const [currentPage, setCurrentPage] = useState(notifications.current_page);
  
  // Format relative time
  const formatRelativeTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) {
      return 'Just now';
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return `${minutes} min ago`;
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    } else if (diffInSeconds < 604800) {
      const days = Math.floor(diffInSeconds / 86400);
      return `${days} day${days > 1 ? 's' : ''} ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  // Mark a notification as read
  const markAsRead = async (id: string) => {
    setLoading((prev) => ({ ...prev, [id]: true }));
    
    try {
      await axios.post(`/api/notifications/${id}/read`);
      // Update the UI (optimistic update)
      const index = notifications.data.findIndex(n => n.id === id);
      if (index > -1) {
        notifications.data[index].read_at = new Date().toISOString();
      }
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
      toast.error('Failed to mark notification as read');
    } finally {
      setLoading((prev) => ({ ...prev, [id]: false }));
    }
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    setLoading((prev) => ({ ...prev, all: true }));
    
    try {
      await axios.post('/api/notifications/mark-all-read');
      // Update the UI (optimistic update)
      notifications.data.forEach(notification => {
        if (!notification.read_at) {
          notification.read_at = new Date().toISOString();
        }
      });
      toast.success('All notifications marked as read');
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);
      toast.error('Failed to mark all notifications as read');
    } finally {
      setLoading((prev) => ({ ...prev, all: false }));
    }
  };

  // Count unread notifications
  const unreadCount = notifications.data.filter(n => !n.read_at).length;

  return (
    <MainLayout>
      <Head title="Notifications" />
      
      <Card className="max-w-4xl mx-auto">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <div>
            <CardTitle className="text-xl flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Notifications
              {unreadCount > 0 && (
                <span className="ml-2 text-sm bg-primary text-primary-foreground rounded-full px-2 py-0.5 inline-flex items-center">
                  {unreadCount} unread
                </span>
              )}
            </CardTitle>
            <CardDescription>
              Stay updated with your appointments, test results, and more
            </CardDescription>
          </div>
          
          <Button 
            onClick={markAllAsRead}
            disabled={unreadCount === 0 || loading.all}
            size="sm"
            className="h-8"
          >
            {loading.all ? (
              <Loader2 className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <CheckIcon className="h-4 w-4 mr-2" />
            )}
            Mark all as read
          </Button>
        </CardHeader>
        
        <CardContent>
          {notifications.data.length === 0 ? (
            <div className="text-center py-12">
              <Bell className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
              <h3 className="text-lg font-medium">No notifications</h3>
              <p className="text-sm text-muted-foreground mt-1">
                You don't have any notifications yet
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {notifications.data.map((notification) => (
                <div 
                  key={notification.id}
                  className={cn(
                    "p-4 rounded-md border relative group transition-colors",
                    !notification.read_at 
                      ? "bg-muted/50 border-primary/20" 
                      : "bg-background hover:bg-muted/30"
                  )}
                >
                  <div className="flex items-start gap-3">
                    <div 
                      className={cn(
                        "h-2 w-2 mt-2 rounded-full shrink-0",
                        !notification.read_at ? "bg-primary" : "bg-transparent"
                      )}
                    />
                    <div className="flex-1">
                      <div className="flex justify-between">
                        <h4 className={cn(
                          "text-sm", 
                          !notification.read_at ? "font-medium" : "font-normal"
                        )}>
                          {notification.data.title}
                        </h4>
                        <span className="text-xs text-muted-foreground">
                          {formatRelativeTime(notification.created_at)}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        {notification.data.description}
                      </p>
                    </div>
                    
                    {!notification.read_at && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => markAsRead(notification.id)}
                        disabled={loading[notification.id]}
                      >
                        {loading[notification.id] ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <CheckIcon className="h-4 w-4" />
                        )}
                        <span className="ml-2">Mark as read</span>
                      </Button>
                    )}
                  </div>
                </div>
              ))}
              
              {/* Pagination */}
              {notifications.last_page > 1 && (
                <div className="mt-6 flex justify-center">
                    <PaginationWithInfo
                        currentPage={notifications.current_page}
                        lastPage={notifications.last_page}
                        total={notifications.total}
                        from={notifications.from || 0}
                        to={notifications.to || 0}
                        onPageChange={setCurrentPage}
                        itemsName="notifications"
                    />
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </MainLayout>
  );
} 