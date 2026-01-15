'use client';

import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';

export default function SuspendedPage() {
  const { data: session } = useSession();
  const router = useRouter();

  /* useEffect(() => {
    if (!session) {
      router.push('/login');
    } else if (session.user.status !== 'suspended') {
      router.push('/');
    }
  }, [session, router]); */

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center py-12 px-4">
      <Card className="max-w-2xl w-full p-8 text-center">
        <div className="text-6xl mb-6">🚫</div>
        <h1 className="text-3xl font-bold text-gray-900 mb-4">Account Suspended</h1>
        <p className="text-gray-600 mb-6">
          Your account has been temporarily suspended due to a violation of our community guidelines or terms of service.
        </p>
        
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 mb-6 text-left">
          <h2 className="font-bold text-gray-900 mb-3">What does this mean?</h2>
          <ul className="space-y-2 text-sm text-gray-700">
            <li>• Your profile and listings are hidden from other users</li>
            <li>• You cannot create new listings or forum posts</li>
            <li>• You cannot interact with other users</li>
            <li>• You can still view your own profile and content</li>
          </ul>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6 text-left">
          <h2 className="font-bold text-gray-900 mb-3">What can you do?</h2>
          <p className="text-sm text-gray-700 mb-3">
            If you believe this suspension was made in error or would like to appeal, please contact our support team:
          </p>
          <p className="text-sm">
            <strong>Email:</strong> support@readx.com<br />
            <strong>Response Time:</strong> Within 24-48 hours
          </p>
        </div>

        <div className="flex gap-4">
          <Button 
            variant="outline" 
            className="flex-1"
            onClick={() => router.push(`/profile/${session?.user?.id}`)}
          >
            View My Profile
          </Button>
          <Button 
            variant="primary" 
            className="flex-1"
            onClick={() => window.location.href = 'mailto:support@readx.com?subject=Account Suspension Appeal'}
          >
            Contact Support
          </Button>
        </div>
      </Card>
    </div>
  );
}
