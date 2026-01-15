
import "./globals.css";

import SessionProvider from '@/components/SessionProvider';
import ToastProvider from '@/components/providers/ToastProvider';
import SocketProvider from '@/components/providers/SocketProvider';
import UnreadMessagesProvider from '@/components/providers/UnreadMessagesProvider';

//const inter = Inter({ subsets: ['latin'] });

export const metadata = {
  title: 'ReadX - Book Exchange Platform',
  description: 'Exchange, discover, and share books with your community',
};

export default function RootLayout({ children }) {
  return (
    <SessionProvider>
      <SocketProvider>
        <UnreadMessagesProvider>
          <ToastProvider />
          {children}
        </UnreadMessagesProvider>
      </SocketProvider>
    </SessionProvider>
  );
}