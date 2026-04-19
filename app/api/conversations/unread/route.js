'use client';

import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { useSession } from 'next-auth/react';
import { useSocket } from '@/components/providers/SocketProvider';
import { 
  requestNotificationPermission, 
  showBrowserNotification, 
  registerServiceWorker,
  sendTestNotification
} from '@/lib/pushNotifications';

const UnreadMessagesContext = createContext({
  unreadCount: 0,
  unreadConversations: [],
  refreshUnreadCount: () => {},
  notificationsEnabled: false,
  enableNotifications: async () => {},
  testNotification: () => {},
});

export const useUnreadMessages = () => {
  const context = useContext(UnreadMessagesContext);
  if (!context) {
    throw new Error('useUnreadMessages must be used within UnreadMessagesProvider');
  }
  return context;
};

export default function UnreadMessagesProvider({ children }) {
  const { data: session } = useSession();
  const { socket, isConnected } = useSocket();
  const [unreadCount, setUnreadCount] = useState(0);
  const [unreadConversations, setUnreadConversations] = useState([]);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);
  
  // Use ref to prevent infinite loops
  const isFetchingRef = useRef(false);

  // Register service worker and check notification permission
  useEffect(() => {
    const initNotifications = async () => {
      await registerServiceWorker();
      
      if ('Notification' in window && Notification.permission === 'granted') {
        console.log('✅ Notifications are enabled');
        setNotificationsEnabled(true);
      } else {
        console.log('⚠️ Notifications not enabled yet');
      }
    };
    
    initNotifications();
  }, []); // Empty dependency array - runs once

  // Memoize fetchUnreadCount to prevent recreating on every render
  const fetchUnreadCount = useCallback(async () => {
    if (!session?.user?.id || isFetchingRef.current) {
      return;
    }

    isFetchingRef.current = true;

    try {
      const res = await fetch('/api/conversations/unread');
      //const data = await res.json();
      if (!res.ok) return;

const data = await res.json().catch(() => null);

if (!data) return;

      if (data.success) {
        console.log('📊 Unread count updated:', data.totalUnread);
        setUnreadCount(data.totalUnread);
        setUnreadConversations(data.unreadConversations);
      }
    } catch (err) {
      console.error('❌ Failed to fetch unread count:', err);
    } finally {
      isFetchingRef.current = false;
    }
  }, [session?.user?.id]); // Only recreate when session.user.id changes

  // Enable push notifications
  const enableNotifications = useCallback(async () => {
    console.log('🔔 Requesting notification permission...');
    const granted = await requestNotificationPermission();
    setNotificationsEnabled(granted);
    
    if (granted) {
      // Send a test notification immediately
      setTimeout(() => {
        showBrowserNotification('Notifications Enabled! 🎉', {
          body: 'You will now receive real-time message notifications',
          icon: '/icon-192x192.png',
          tag: 'enable-notification'
        });
      }, 500);
    }
    
    return granted;
  }, []); // No dependencies

  // Test notification function
  const testNotification = useCallback(() => {
    console.log('🧪 Testing notification...');
    sendTestNotification();
  }, []); // No dependencies

  // Initial fetch - only once when session changes
  useEffect(() => {
    if (session?.user?.id) {
      console.log('🔄 Initial unread count fetch for user:', session.user.id);
      fetchUnreadCount();
    }
  }, [session?.user?.id, fetchUnreadCount]);

  // Listen for real-time updates
  useEffect(() => {
    if (!socket || !session?.user?.id) return;

    console.log('👂 Setting up socket listeners for notifications...');

    // Listen for new message notifications
    const handleNewMessage = (data) => {
      console.log('🔔 New message notification received:', data);
      fetchUnreadCount();
      
      // Show notification if enabled
      if (notificationsEnabled) {
        console.log('📨 Showing browser notification...');
        const notification = showBrowserNotification(
          `New message from ${data.sender.name}`,
          {
            body: data.message.text.substring(0, 100),
            icon: data.sender.image || '/icon-192x192.png',
            tag: `message-${data.conversationId}`,
            data: {
              url: `/messages/${data.sender._id}`,
              conversationId: data.conversationId
            },
            onClick: () => {
              console.log('🖱️ Notification clicked, navigating...');
              window.location.href = `/messages/${data.sender._id}`;
            }
          }
        );
        
        if (notification) {
          console.log('✅ Notification shown successfully');
        } else {
          console.log('❌ Failed to show notification');
        }
      }
    };

    const handleMessagesRead = () => {
      console.log('✓ Messages read - updating unread count');
      fetchUnreadCount();
    };

    const handleRefreshCount = () => {
      console.log('🔄 Refreshing unread count');
      fetchUnreadCount();
    };

    // Register listeners
    socket.on('new_message_notification', handleNewMessage);
    socket.on('messages_read_notification', handleMessagesRead);
    socket.on('refresh_unread_count', handleRefreshCount);

    return () => {
      console.log('🔌 Cleaning up notification listeners');
      socket.off('new_message_notification', handleNewMessage);
      socket.off('messages_read_notification', handleMessagesRead);
      socket.off('refresh_unread_count', handleRefreshCount);
    };
  }, [socket, session?.user?.id, notificationsEnabled, fetchUnreadCount]);

  return (
    <UnreadMessagesContext.Provider 
      value={{ 
        unreadCount, 
        unreadConversations, 
        refreshUnreadCount: fetchUnreadCount,
        notificationsEnabled,
        enableNotifications,
        testNotification
      }}
    >
      {children}
    </UnreadMessagesContext.Provider>
  );
}
