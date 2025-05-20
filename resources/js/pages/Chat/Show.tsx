import { useState, useEffect, useRef } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import axios from 'axios';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChevronLeft, Send, User } from 'lucide-react';
import MainLayout from '@/layouts/main-layout';
import { toast } from 'sonner';
import { SharedData } from '@/types';
import echo from '@/lib/echo';

dayjs.extend(relativeTime);

interface Message {
  id: number;
  sender_id: number;
  recipient_id: number;
  content: string;
  created_at: string;
  read_at: string | null;
  sender?: {
    id: number;
    name: string;
    profile_photo: string;
    role: string;
    last_active_at: string | null;
  };
}

interface User {
  id: number;
  name: string;
  profile_photo: string;
  role: string;
  last_active_at: string | null;
}

interface Conversation {
  user: User;
  last_message: Message | null;
  unread_count: number;
}

interface ShowProps {
  recipient: User;
  messages: Message[];
  conversations: Conversation[];
}

interface PresenceUser {
  id: number;
  name: string;
  profile_photo?: string;
}

export default function ChatShow({ recipient, messages: initialMessages, conversations }: ShowProps) {
  const auth = usePage<SharedData>().props.auth;
  const currentUser = auth.user;
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [newMessage, setNewMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [otherUserTyping, setOtherUserTyping] = useState(false);
  const typingTimeoutRef = useRef<number | null>(null);

  // Scroll to bottom when messages change
  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  // Handle incoming messages via Echo
  useEffect(() => {
    // Listen using Laravel Echo instead of Pusher directly
    
    const channel = echo.private(`chat.${currentUser.id}`);
    
    // Add debug logging for development
    console.log(`Listening for messages on channel: chat.${currentUser.id}`);
    
    // Important: Remove the .message namespace prefix - Laravel Echo adds the namespace itself
    channel.listen('.sent', (data: Message) => {
      // Log message received for debugging
      console.log('Message received via real-time:', data);
      
      // More robust state update that ensures we don't add duplicate messages
      setMessages(prevMessages => {
        // Check if this message already exists in our state (prevents duplicates)
        const messageExists = prevMessages.some(msg => msg.id === data.id);
        if (messageExists) return prevMessages;
        
        // Add the new message to the state
        return [...prevMessages, data];
      });
      
      // Mark the message as read immediately
      markMessagesAsRead([data.id]);
      
      // Force scroll to bottom when new message arrives
      setTimeout(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    });
    
    // Listen for the 'message.read' event - also remove the namespace prefix
    channel.listen('.read', (data: { id: number, read_at: string }) => {
      setMessages(prev => 
        prev.map(message => 
          message.id === data.id 
            ? { ...message, read_at: data.read_at } 
            : message
        )
      );
    });
    
    return () => {
      channel.stopListening('.sent');
      channel.stopListening('.read');
    };
  }, [currentUser.id]);

  // Handle user status changes via Echo
  useEffect(() => {
    // User status is on a public channel
    const channel = echo.channel('user-status');
    
    // Important: Echo uses the format '.status' not 'user.status'
    channel.listen('.status', (data: { user_id: number; status: string; last_active_at: string | null }) => {
      if (data.user_id === recipient.id) {
        recipient.last_active_at = data.last_active_at;
      }
    });
    
    return () => {
      channel.stopListening('.status');
    };
  }, [recipient.id]);

  // Mark messages as read
  const markMessagesAsRead = async (messageIds: number[]) => {
    if (messageIds.length === 0) return;
    
    try {
      await axios.post('/chat/mark-as-read', { message_ids: messageIds });
    } catch (error) {
      console.error('Failed to mark messages as read:', error);
    }
  };

  // Handle sending a new message
  const handleSendMessage = async () => {
    if (!newMessage.trim() || isSubmitting) return;
    
    setIsSubmitting(true);
    
    try {
      const response = await axios.post('/chat/send', {
        recipient_id: recipient.id,
        content: newMessage.trim(),
      });
      
      // Add the new message to the state
      setMessages([...messages, response.data]);
      
      // Clear the input
      setNewMessage('');
    } catch (error) {
      console.error('Failed to send message:', error);
      toast.error('Failed to send message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Format time for message bubbles
  const formatMessageTime = (timeString: string) => {
    const time = dayjs(timeString);
    const now = dayjs();
    
    if (now.diff(time, 'day') < 1) {
      return time.format('HH:mm');
    } else if (now.diff(time, 'week') < 1) {
      return `${time.format('ddd')} ${time.format('HH:mm')}`;
    } else {
      return time.format('MMM DD, HH:mm');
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

  useEffect(() => {
    // Create a unique conversation ID based on both user IDs, order doesn't matter
    const userIds = [currentUser.id, recipient.id].sort().join('-');
    
    // Join the presence channel for this conversation
    const presenceChannel = echo.join(`chat.presence.${userIds}`);
    
    // Handle user join/leave events
    presenceChannel
      .here((users: PresenceUser[]) => {
      })
      .joining((user: PresenceUser) => {
      })
      .leaving((user: PresenceUser) => {
        if (user.id === recipient.id) {
          setOtherUserTyping(false);
        }
      });
    
    // Listen for typing indicators
    presenceChannel.listenForWhisper('typing', (data: { typing: boolean, user_id: number }) => {
      if (data.user_id === recipient.id) {
        setOtherUserTyping(data.typing);
      }
    });
    
    return () => {
      echo.leave(`chat.presence.${userIds}`);
    };
  }, [currentUser.id, recipient.id]);

  const handleTyping = () => {
    // Don't send typing events if the message is empty (user is not typing)
    if (!newMessage.trim()) return;
    
    // Create a unique conversation ID
    const userIds = [currentUser.id, recipient.id].sort().join('-');
    
    // Only emit if not already typing
    if (!isTyping) {
      echo.join(`chat.presence.${userIds}`).whisper('typing', {
        typing: true,
        user_id: currentUser.id
      });
      
      setIsTyping(true);
    }
    
    // Clear any existing timeout
    if (typingTimeoutRef.current) {
      window.clearTimeout(typingTimeoutRef.current);
    }
    
    // Set timeout to stop typing indicator after 3 seconds
    typingTimeoutRef.current = window.setTimeout(() => {
      echo.join(`chat.presence.${userIds}`).whisper('typing', {
        typing: false,
        user_id: currentUser.id
      });
      
      setIsTyping(false);
      typingTimeoutRef.current = null;
    }, 3000);
  };

  return (
    <MainLayout>
      <Head title={`Chat with ${recipient.name}`} />
      
      <div className="flex flex-col h-[calc(100vh-64px)]">
        {/* Header */}
        <div className="flex items-center p-4 border-b border-gray-200 bg-white">
          <Link href="/chat" className="mr-4">
            <ChevronLeft size={20} className="text-gray-500" />
          </Link>
          <div className="flex items-center">
            <Avatar className="h-10 w-10">
              <AvatarImage src={recipient.profile_photo} alt={recipient.name} />
              <AvatarFallback>{recipient.name.substring(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-900">{recipient.name}</p>
              <p className="text-xs text-gray-500">{getUserStatus(recipient)}</p>
            </div>
          </div>
        </div>
        
        {/* Messages */}
        <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full">
              <div className="bg-gray-100 rounded-full p-6 mb-4">
                <User size={32} className="text-gray-400" />
              </div>
              <p className="text-gray-500">No messages yet</p>
              <p className="text-sm text-gray-400 mt-1">Send a message to start the conversation</p>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((message, index) => {
                const isCurrentUser = message.sender_id === currentUser.id;
                const showDate = index === 0 || 
                  dayjs(message.created_at).format('YYYY-MM-DD') !== 
                  dayjs(messages[index - 1].created_at).format('YYYY-MM-DD');
                
                return (
                  <div key={message.id}>
                    {showDate && (
                      <div className="flex justify-center my-4">
                        <span className="px-3 py-1 text-xs bg-gray-100 rounded-full text-gray-500">
                          {dayjs(message.created_at).format('MMMM D, YYYY')}
                        </span>
                      </div>
                    )}
                    <div className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}>
                      <div className="flex flex-col max-w-[75%]">
                        <div 
                          className={`px-4 py-2 rounded-2xl break-words ${
                            isCurrentUser 
                              ? 'bg-blue-600 text-white rounded-tr-none' 
                              : 'bg-gray-100 text-gray-900 rounded-tl-none'
                          }`}
                        >
                          {message.content}
                        </div>
                        <div className={`flex items-center text-xs mt-1 ${isCurrentUser ? 'justify-end' : 'justify-start'}`}>
                          <span className="text-gray-500">
                            {formatMessageTime(message.created_at)}
                          </span>
                          {isCurrentUser && message.read_at && (
                            <span className="ml-2 text-blue-500">Seen</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>
          )}
          {otherUserTyping && (
            <div className="flex items-center text-gray-500 text-sm mb-2">
              <span className="mr-2">{recipient.name} is typing...</span>
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></div>
              </div>
            </div>
          )}
        </ScrollArea>
        
        {/* Message input */}
        <div className="p-4 border-t border-gray-200 bg-white">
          <div className="flex items-center">
            <Input
              type="text"
              placeholder="Type a message..."
              className="flex-1"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              onInput={handleTyping}
            />
            <Button 
              className="ml-2" 
              onClick={handleSendMessage}
              disabled={!newMessage.trim() || isSubmitting}
            >
              <Send size={18} />
            </Button>
          </div>
        </div>
      </div>
    </MainLayout>
  );
} 