import { useState, useEffect } from 'react';
import { Head, Link } from '@inertiajs/react';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { SearchIcon } from 'lucide-react';
import MainLayout from '@/layouts/main-layout';
import { ScrollArea } from '@/components/ui/scroll-area';

dayjs.extend(relativeTime);

interface User {
  id: number;
  name: string;
  profile_photo: string;
  role: string;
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

interface IndexProps {
  conversations: Conversation[];
}

function ChatIndex({ conversations: initialConversations }: IndexProps) {
  const [conversations, setConversations] = useState<Conversation[]>(initialConversations);
  const [searchTerm, setSearchTerm] = useState('');

  // Filter conversations based on search term
  const filteredConversations = conversations.filter(conversation => 
    conversation.user.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle online status changes via Pusher
  useEffect(() => {
    const pusher = (window as any).pusher;
    
    if (!pusher) return;
    
    const channel = pusher.subscribe('user-status');
    
    channel.bind('user.status', (data: { user_id: number; status: string; last_active_at: string | null }) => {
      setConversations(prevConversations => 
        prevConversations.map(conversation => {
          if (conversation.user.id === data.user_id) {
            return {
              ...conversation,
              user: {
                ...conversation.user,
                last_active_at: data.last_active_at
              }
            };
          }
          return conversation;
        })
      );
    });
    
    return () => {
      channel.unbind();
      pusher.unsubscribe('user-status');
    };
  }, []);

  // Format time for display
  const formatTime = (timeString: string | null) => {
    if (!timeString) return '';
    
    const time = dayjs(timeString);
    const now = dayjs();
    
    if (now.diff(time, 'day') < 1) {
      return time.format('HH:mm');
    } else if (now.diff(time, 'day') < 7) {
      return time.format('ddd');
    } else {
      return time.format('MMM DD');
    }
  };

  // Get user status (online, offline with last seen)
  const getUserStatus = (user: User) => {
    if (!user.last_active_at) return 'Offline';
    
    const lastActive = dayjs(user.last_active_at);
    const now = dayjs();
    
    // If active in the last 5 minutes, consider online
    if (now.diff(lastActive, 'minute') < 5) {
      return 'Online';
    }
    
    // Otherwise show last seen
    if (now.diff(lastActive, 'hour') < 24) {
      return `Last seen ${lastActive.fromNow()}`;
    }
    
    return `Last seen ${lastActive.format('MMM DD, YYYY')}`;
  };

  // Get color for user status badge
  const getStatusColor = (user: User) => {
    if (!user.last_active_at) return 'bg-gray-400';
    
    const lastActive = dayjs(user.last_active_at);
    const now = dayjs();
    
    if (now.diff(lastActive, 'minute') < 5) {
      return 'bg-green-500';
    }
    
    return 'bg-gray-400';
  };

  return (
    <MainLayout>
      <Head title="Chat" />
      
      <div className="flex flex-col h-[calc(100vh-64px)]">
        <div className="p-4 border-b border-gray-200 bg-white">
          <h1 className="text-2xl font-semibold">Messages</h1>
          <div className="mt-4 relative">
            <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <Input
              type="text"
              placeholder="Search conversations..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        
        <ScrollArea className="flex-1 pb-16">
          {filteredConversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full p-4 text-center">
              <div className="bg-gray-100 rounded-full p-6 mb-4">
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-500">
                  <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900">No conversations found</h3>
              <p className="text-gray-500 mt-1">
                {searchTerm ? 'Try a different search term' : 'Start a new conversation to connect with users'}
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-200">
              {filteredConversations.map((conversation) => (
                <li key={conversation.user.id}>
                  <Link
                    href={`/chat/${conversation.user.id}`}
                    className="flex px-4 py-3 hover:bg-gray-50 transition-colors"
                  >
                    <div className="relative">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={conversation.user.profile_photo} alt={conversation.user.name} />
                        <AvatarFallback>{conversation.user.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <span 
                        className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white ${getStatusColor(conversation.user)}`} 
                      />
                    </div>
                    <div className="ml-3 flex-1 flex flex-col overflow-hidden">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-gray-900">{conversation.user.name}</p>
                        {conversation.last_message && (
                          <p className="text-xs text-gray-500">
                            {formatTime(conversation.last_message.created_at)}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center mt-1">
                        {conversation.last_message ? (
                          <p className="text-sm text-gray-500 truncate">
                            {conversation.last_message.content}
                          </p>
                        ) : (
                          <p className="text-sm text-gray-400 italic">No messages yet</p>
                        )}
                        {conversation.unread_count > 0 && (
                          <Badge variant="destructive" className="ml-auto">
                            {conversation.unread_count}
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-gray-400 mt-1">{getUserStatus(conversation.user)}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </ScrollArea>
      </div>
    </MainLayout>
  );
}

export default ChatIndex; 