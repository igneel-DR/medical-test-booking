import { useState, useEffect } from 'react';
import { Link } from '@inertiajs/react';
import axios from 'axios';
import { MessageSquareIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import echo from '@/lib/echo';

interface User {
  id: number;
  name: string;
  profile_photo: string;
  last_active_at: string | null;
}

interface Message {
  id: number;
  content: string;
  created_at: string;
  read_at: string | null;
}

interface Conversation {
  user: User;
  last_message: Message | null;
  unread_count: number;
}

export default function ChatNotification({ userId }: { userId: number }) {
  const [unreadCount, setUnreadCount] = useState(0);
  const [recentChats, setRecentChats] = useState<Conversation[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  // Fetch unread message count
  useEffect(() => {
    const fetchUnreadCount = async () => {
      try {
        const response = await axios.get('/chat/unread-count');
        setUnreadCount(response.data.count);
      } catch (error) {
        console.error('Failed to fetch unread message count:', error);
      }
    };

    fetchUnreadCount();
    
    // Set up interval to refresh count (every 30 seconds)
    const intervalId = setInterval(fetchUnreadCount, 30000);
    
    // Clear interval on component unmount
    return () => clearInterval(intervalId);
  }, []);

  // Listen for new messages via Echo
  useEffect(() => {
    //console.log(`ChatNotification subscribing to private channel: chat.${userId}`);
    
    // Use Laravel Echo to listen for the message.sent event
    const channel = echo.private(`chat.${userId}`);
    
    // Important: When using Echo, the event name format is '.sent', not 'message.sent'
    // Laravel Echo adds the namespace prefix automatically
    channel.listen('.sent', (data: any) => {
      //console.log('ChatNotification received message:', data);
      // Increment unread count
      setUnreadCount(prev => prev + 1);
    });
    
    return () => {
      channel.stopListening('.sent');
    };
  }, [userId]);

  // Fetch recent chats when dropdown is opened
  const handleOpenChange = async (open: boolean) => {
    setIsOpen(open);
    
    if (open) {
      try {
        const response = await axios.get('/chat/conversations');
        if (response.data.conversations) {
          setRecentChats(response.data.conversations);
        }
      } catch (error) {
        console.error('Failed to fetch recent chats:', error);
      }
    }
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={handleOpenChange}>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <MessageSquareIcon className="h-5 w-5 text-gray-500" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-[10px] font-medium text-white">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-80" align="end">
        <DropdownMenuLabel className="flex items-center justify-between">
          <span>Messages</span>
          <Link href="/chat" className="text-xs text-blue-600 hover:text-blue-800">
            View All
          </Link>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {recentChats.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
              <MessageSquareIcon className="h-6 w-6 text-gray-400" />
            </div>
            <p className="mt-2 text-sm text-gray-500">No recent messages</p>
            <Link 
              href="/chat" 
              className="mt-3 inline-flex items-center rounded-md border border-transparent bg-blue-600 px-3 py-2 text-sm font-medium leading-4 text-white shadow-sm hover:bg-blue-700"
            >
              Start a chat
            </Link>
          </div>
        ) : (
          <ScrollArea className="max-h-[320px]">
            {recentChats.slice(0, 6).map((chat) => (
              <Link
                key={chat.user.id}
                href={`/chat/${chat.user.id}`}
                className="flex items-center px-4 py-3 hover:bg-gray-50"
              >
                <div className="relative">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={chat.user.profile_photo} alt={chat.user.name} />
                    <AvatarFallback>{chat.user.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                  </Avatar>
                  {chat.user.last_active_at && new Date(chat.user.last_active_at).getTime() > (Date.now() - 5 * 60 * 1000) && (
                    <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-green-500 border-2 border-white" />
                  )}
                </div>
                <div className="ml-3 flex-1 overflow-hidden">
                  <div className="flex items-center justify-between">
                    <p className="truncate text-sm font-medium text-gray-900">{chat.user.name}</p>
                    {chat.last_message && (
                      <p className="text-xs text-gray-500">
                        {new Date(chat.last_message.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    )}
                  </div>
                  <p className="truncate text-sm text-gray-500">
                    {chat.last_message ? chat.last_message.content : 'No messages yet'}
                  </p>
                  {chat.unread_count > 0 && (
                    <Badge variant="destructive" className="mt-1">
                      {chat.unread_count > 1 ? `${chat.unread_count} new messages` : '1 new message'}
                    </Badge>
                  )}
                </div>
              </Link>
            ))}
          </ScrollArea>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
} 