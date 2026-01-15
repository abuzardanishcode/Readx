'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import { useSocket } from '@/components/providers/SocketProvider';
import { useUnreadMessages } from '@/components/providers/UnreadMessagesProvider';

export default function MessagesPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const { socket, isConnected } = useSocket();
  const { refreshUnreadCount } = useUnreadMessages();
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (session) {
      fetchConversations();
    }
  }, [session]);

  // Listen for real-time updates
  useEffect(() => {
    if (!socket || !session) return;

    // Listen for new message notifications
    socket.on('new_message_notification', (data) => {
      console.log('🔔 New message notification:', data);
      
      // Refresh conversations
      fetchConversations();
      
      // Show toast notification
      toast(`New message from ${data.sender.name}`, {
        icon: '💬',
        duration: 3000,
        onClick: () => router.push(`/messages/${data.sender._id}`)
      });
      
      // Play notification sound
      if (typeof Audio !== 'undefined') {
        const audio = new Audio('/notification.mp3');
        audio.play().catch(e => console.log('Audio play failed:', e));
      }
    });

    // Listen for conversation refresh
    socket.on('refresh_conversations', () => {
      console.log('🔄 Refreshing conversations');
      fetchConversations();
    });

    return () => {
      socket.off('new_message_notification');
      socket.off('refresh_conversations');
    };
  }, [socket, session]);

  const fetchConversations = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/conversations');
      const data = await res.json();

      if (data.success) {
        setConversations(data.conversations);
        // Also refresh unread count
        refreshUnreadCount();
      } else {
        toast.error(data.error || 'Failed to load conversations');
      }
    } catch (err) {
      console.error('Fetch conversations error:', err);
      toast.error('Failed to load conversations');
    } finally {
      setLoading(false);
    }
  };

  const getOtherUser = (conv) => {
    if (!session) return null;
    return conv.participants.find(p => p._id.toString() !== session.user.id.toString());
  };

  const formatTime = (date) => {
    if (!date) return '';
    const messageDate = new Date(date);
    const now = new Date();
    const diff = now - messageDate;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) {
      return messageDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    } else if (days === 1) {
      return 'Yesterday';
    } else if (days < 7) {
      return `${days}d ago`;
    } else {
      return messageDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  if (!session) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="p-8 text-center">
          <p className="text-gray-700 mb-4">Please login to access messages</p>
          <button 
            onClick={() => router.push('/login')}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Login
          </button>
        </Card>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold text-gray-900">Messages</h1>
            {isConnected ? (
              <Badge variant="success" size="sm">● Real-time</Badge>
            ) : (
              <Badge variant="default" size="sm">● Connecting...</Badge>
            )}
          </div>

          <Card className="overflow-hidden">
            {conversations.length === 0 ? (
              <div className="p-12 text-center">
                <div className="text-6xl mb-4">💬</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">No conversations yet</h3>
                <p className="text-gray-600 mb-4">Start chatting with book owners!</p>
                <button 
                  onClick={() => router.push('/books')}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Browse Books
                </button>
              </div>
            ) : (
              <div className="divide-y">
                {conversations.map((conv) => {
                  const otherUser = getOtherUser(conv);
                  if (!otherUser) return null;

                  return (
                    <div
                      key={conv._id}
                      onClick={() => router.push(`/messages/${otherUser._id}`)}
                      className="p-4 hover:bg-gray-50 cursor-pointer transition-colors flex items-center gap-4"
                    >
                      <div className="relative">
                        <img 
                          src={otherUser.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(otherUser.name)}&background=random`}
                          alt={otherUser.name}
                          className="w-14 h-14 rounded-full border-2 border-gray-200"
                        />
                        {conv.unreadCount > 0 && (
                          <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full min-w-[24px] h-6 flex items-center justify-center px-1.5 animate-pulse">
                            {conv.unreadCount > 99 ? '99+' : conv.unreadCount}
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <h3 className="font-bold text-gray-900 truncate">{otherUser.name}</h3>
                          {conv.lastMessage && (
                            <span className="text-xs text-gray-500 ml-2 flex-shrink-0">
                              {formatTime(conv.lastMessage.timestamp)}
                            </span>
                          )}
                        </div>
                        {conv.lastMessage ? (
                          <p className={`text-sm truncate ${conv.unreadCount > 0 ? 'text-gray-900 font-semibold' : 'text-gray-600'}`}>
                            {conv.lastMessage.sender?.toString() === session.user.id.toString() && 'You: '}
                            {conv.lastMessage.text}
                          </p>
                        ) : (
                          <p className="text-sm text-gray-400">No messages yet</p>
                        )}
                      </div>

                      {conv.book && (
                        <img 
                          src={conv.book.image}
                          alt={conv.book.title}
                          className="w-10 h-14 object-cover rounded flex-shrink-0"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
