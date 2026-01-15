export const requestNotificationPermission = async () => {
  if (!('Notification' in window)) {
    console.log('❌ This browser does not support notifications');
    return false;
  }

  console.log('🔔 Current permission:', Notification.permission);

  if (Notification.permission === 'granted') {
    console.log('✅ Notification permission already granted');
    return true;
  }

  if (Notification.permission !== 'denied') {
    const permission = await Notification.requestPermission();
    console.log('🔔 Permission result:', permission);
    return permission === 'granted';
  }

  console.log('❌ Notification permission denied');
  return false;
};

export const showBrowserNotification = (title, options = {}) => {
  console.log('🔔 Attempting to show notification:', title);
  console.log('🔔 Notification permission:', Notification.permission);
  
  if (Notification.permission === 'granted') {
    try {
      const notification = new Notification(title, {
        icon: options.icon || '/icon-192x192.png',
        body: options.body || '',
        badge: '/badge-72x72.png',
        vibrate: [200, 100, 200],
        data: options.data || {},
        requireInteraction: false,
        silent: false,
        tag: options.tag || 'default',
        ...options
      });

      console.log('✅ Notification created:', notification);

      notification.onclick = (event) => {
        console.log('🖱️ Notification clicked');
        event.preventDefault();
        window.focus();
        if (options.onClick) {
          options.onClick();
        }
        notification.close();
      };

      notification.onerror = (error) => {
        console.error('❌ Notification error:', error);
      };

      notification.onshow = () => {
        console.log('✅ Notification shown');
      };

      notification.onclose = () => {
        console.log('🔔 Notification closed');
      };

      return notification;
    } catch (error) {
      console.error('❌ Error creating notification:', error);
      return null;
    }
  } else {
    console.log('❌ Notification permission not granted:', Notification.permission);
    return null;
  }
};

export const registerServiceWorker = async () => {
  if ('serviceWorker' in navigator) {
    try {
      const registration = await navigator.serviceWorker.register('/sw.js', {
        scope: '/'
      });
      
      console.log('✅ Service Worker registered successfully:', registration.scope);
      
      // Wait for the service worker to be ready
      await navigator.serviceWorker.ready;
      console.log('✅ Service Worker is ready');
      
      return registration;
    } catch (error) {
      console.error('❌ Service Worker registration failed:', error);
      return null;
    }
  } else {
    console.log('❌ Service Workers not supported');
    return null;
  }
};

// Test notification function
export const sendTestNotification = () => {
  console.log('🧪 Sending test notification...');
  return showBrowserNotification('Test Notification', {
    body: 'This is a test notification from ReadX!',
    icon: '/icon-192x192.png',
    tag: 'test-notification'
  });
};
