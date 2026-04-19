'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useSocket } from './SocketProvider';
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
  }, []);

  // Enable push notifications
  const enableNotifications = async () => {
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
  };

  // Test notification function
  const testNotification = () => {
    console.log('🧪 Testing notification...');
    sendTestNotification();
  };

  // Fetch initial unread count
  const fetchUnreadCount = async () => {
    if (!session?.user?.id) return;

    try {
      const res = await fetch('/api/conversations/unread');
        if (!res.ok) return;

const data = await res.json().catch(() => null);

      //const data = await res.json();

      if (data.success) {
        console.log('📊 Unread count updated:', data.totalUnread);
        setUnreadCount(data.totalUnread);
        setUnreadConversations(data.unreadConversations);
      }
    } catch (err) {
      console.error('❌ Failed to fetch unread count:', err);
    }
  };

  // Initial fetch
  useEffect(() => {
    if (session?.user?.id) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchUnreadCount();
    }
  }, [fetchUnreadCount, session?.user?.id]);

  // Listen for real-time updates
  useEffect(() => {
    if (!socket || !session?.user?.id) return;

    console.log('👂 Listening for message notifications...');

    // Listen for new message notifications
    socket.on('new_message_notification', (data) => {
      console.log('🔔 New message notification received:', data);
      fetchUnreadCount();
      
      // ALWAYS show notification if enabled (even if tab is active for testing)
      if (notificationsEnabled) {
        console.log('📨 Showing browser notification...');
        const notification = showBrowserNotification(
          `New message from ${data.sender.name}`,
          {
            body: data.message.text.substring(0, 100), // Limit text length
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
      } else {
        console.log('⚠️ Notifications not enabled, skipping...');
      }
    });

    // Listen for messages being read
    socket.on('messages_read_notification', () => {
      console.log('✓ Messages read - updating unread count');
      fetchUnreadCount();
    });

    // Listen for refresh events
    socket.on('refresh_unread_count', () => {
      console.log('🔄 Refreshing unread count');
      fetchUnreadCount();
    });

    return () => {
      console.log('🔌 Cleaning up notification listeners');
      socket.off('new_message_notification');
      socket.off('messages_read_notification');
      socket.off('refresh_unread_count');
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
