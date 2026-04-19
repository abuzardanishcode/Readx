'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';

export default function UserDashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }

    if (status === 'authenticated' && session?.user) {
      if (session) {
        // Merge session data with hardcoded stats
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setUser({
          id: session.user?.id || '1',
          name: session.user?.name || 'User',
          email: session.user?.email || 'user@example.com',
          avatar: session.user?.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(session.user?.name || 'User')}&background=0D8ABC&color=fff&size=200`,
          memberSince: new Date(session.user?.createdAt || Date.now()).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
          stats: {
            booksListed: 12,
            activeListings: 8,
            completedExchanges: 15,
            pendingRequests: 3,
            totalViews: 1245,
            totalLikes: 89
          },
          recentActivity: [
            {
              id: '1',
              type: 'exchange',
              text: 'Completed exchange of "The Alchemist" with Rajesh Kumar',
              time: '2 hours ago',
              icon: '🔄'
            },
            {
              id: '2',
              type: 'message',
              text: 'New message from Priya Sharma about "Atomic Habits"',
              time: '5 hours ago',
              icon: '💬'
            },
            {
              id: '3',
              type: 'like',
              text: 'Your listing "Clean Code" received 5 new likes',
              time: '1 day ago',
              icon: '❤️'
            },
            {
              id: '4',
              type: 'listing',
              text: 'Successfully listed "Sapiens" for exchange',
              time: '2 days ago',
              icon: '📚'
            }
          ],
          myListings: [
            {
              id: '1',
              title: 'Clean Code',
              author: 'Robert C. Martin',
              image: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=200&h=300&fit=crop',
              condition: 'Good',
              listingType: 'Exchange',
              views: 156,
              likes: 24,
              status: 'Active'
            },
            {
              id: '2',
              title: 'Sapiens',
              author: 'Yuval Noah Harari',
              image: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=200&h=300&fit=crop',
              condition: 'Like New',
              listingType: 'Sell',
              views: 89,
              likes: 12,
              status: 'Active'
            },
            {
              id: '3',
              title: '1984',
              author: 'George Orwell',
              image: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=200&h=300&fit=crop',
              condition: 'Fair',
              listingType: 'Donate',
              views: 234,
              likes: 45,
              status: 'Exchanged'
            }
          ],
          savedBooks: [
            {
              id: '1',
              title: 'The Psychology of Money',
              author: 'Morgan Housel',
              owner: 'Ananya Gupta',
              image: 'https://images.unsplash.com/photo-1589998059171-988d887df646?w=200&h=300&fit=crop'
            },
            {
              id: '2',
              title: 'Atomic Habits',
              author: 'James Clear',
              owner: 'Priya Sharma',
              image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=200&h=300&fit=crop'
            }
          ],
          notifications: [
            { id: '1', text: 'Rajesh Kumar accepted your exchange request', time: '1 hour ago', read: false },
            { id: '2', text: 'New book listed in your area: "The Subtle Art"', time: '3 hours ago', read: false },
            { id: '3', text: 'Your book "Clean Code" got 10 views today', time: '1 day ago', read: true }
          ]
        });
      }
    }
  }, [session, status, router]);

  if (status === 'loading' || !user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  

  const statCards = [
    { label: 'Books Listed', value: user.stats.booksListed, icon: '📚', color: 'blue' },
    { label: 'Active Listings', value: user.stats.activeListings, icon: '📖', color: 'green' },
    { label: 'Exchanges Done', value: user.stats.completedExchanges, icon: '🔄', color: 'purple' },
    { label: 'Pending Requests', value: user.stats.pendingRequests, icon: '⏳', color: 'orange' },
    { label: 'Total Views', value: user.stats.totalViews, icon: '👁️', color: 'pink' },
    { label: 'Total Likes', value: user.stats.totalLikes, icon: '❤️', color: 'red' }
  ];

  const colorClasses = {
    blue: 'from-blue-500 to-blue-600',
    green: 'from-green-500 to-green-600',
    purple: 'from-purple-500 to-purple-600',
    orange: 'from-orange-500 to-orange-600',
    pink: 'from-pink-500 to-pink-600',
    red: 'from-red-500 to-red-600'
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-3">
            My Dashboard
          </h1>
          <p className="text-gray-600 text-lg">{ `Welcome back, ${user.name}! Here's what's happening with your books. `}</p>
        </div>

        {/* Profile Card */}
        <Card className="p-6 mb-8">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <img 
              src={user.avatar}
              alt={user.name}
              className="w-24 h-24 rounded-full border-4 border-blue-500"
            />
            <div className="flex-1 text-center md:text-left">
              <h2 className="text-2xl font-bold text-gray-900 mb-1">{user.name}</h2>
              <p className="text-gray-600 mb-2">{user.email}</p>
              <Badge variant="primary">Member since {user.memberSince}</Badge>
            </div>
            <div className="flex gap-3">
              <Link href={`/profile/${user.id}`}>
                <Button variant="outline">View Profile</Button>
              </Link>
              <Button variant="primary">Edit Profile</Button>
            </div>
          </div>
        </Card>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          {statCards.map((stat, index) => (
            <Card key={index} className="p-4 hover:scale-105 transition-transform">
              <div className={`w-12 h-12 bg-gradient-to-br ${colorClasses[stat.color]} rounded-lg flex items-center justify-center text-2xl mb-3 shadow-lg`}>
                {stat.icon}
              </div>
              <div className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</div>
              <div className="text-sm text-gray-600">{stat.label}</div>
            </Card>
          ))}
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <div className="flex flex-wrap gap-2">
            {['overview', 'listings', 'saved', 'activity'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-3 rounded-lg font-semibold transition-all ${
                  activeTab === tab
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg'
                    : 'bg-white text-gray-700 hover:bg-gray-100'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Quick Actions */}
                <Card className="p-6">
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">Quick Actions</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <Link href="/list-book">
                      <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border-2 border-blue-200 hover:border-blue-400 transition-colors cursor-pointer">
                        <div className="text-3xl mb-2">➕</div>
                        <h4 className="font-bold text-gray-900 mb-1">List a Book</h4>
                        <p className="text-sm text-gray-600">Share your books with the community</p>
                      </div>
                    </Link>
                    <Link href="/books">
                      <div className="p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border-2 border-green-200 hover:border-green-400 transition-colors cursor-pointer">
                        <div className="text-3xl mb-2">🔍</div>
                        <h4 className="font-bold text-gray-900 mb-1">Browse Books</h4>
                        <p className="text-sm text-gray-600">Discover books near you</p>
                      </div>
                    </Link>
                    <Link href="/forum">
                      <div className="p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border-2 border-purple-200 hover:border-purple-400 transition-colors cursor-pointer">
                        <div className="text-3xl mb-2">💬</div>
                        <h4 className="font-bold text-gray-900 mb-1">Join Forum</h4>
                        <p className="text-sm text-gray-600">Discuss with book lovers</p>
                      </div>
                    </Link>
                    <Link href="/messages">
                      <div className="p-4 bg-gradient-to-r from-orange-50 to-red-50 rounded-lg border-2 border-orange-200 hover:border-orange-400 transition-colors cursor-pointer">
                        <div className="text-3xl mb-2">✉️</div>
                        <h4 className="font-bold text-gray-900 mb-1">Messages</h4>
                        <p className="text-sm text-gray-600">Chat with other users</p>
                      </div>
                    </Link>
                  </div>
                </Card>

                {/* Recent Activity */}
                <Card className="p-6">
                  <h3 className="text-2xl font-bold text-gray-900 mb-4">Recent Activity</h3>
                  <div className="space-y-4">
                    {user.recentActivity.map((activity) => (
                      <div key={activity.id} className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                        <div className="text-3xl">{activity.icon}</div>
                        <div className="flex-1">
                          <p className="text-gray-900 font-medium">{activity.text}</p>
                          <p className="text-sm text-gray-500 mt-1">{activity.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            )}

            {/* My Listings Tab */}
            {activeTab === 'listings' && (
              <Card className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-bold text-gray-900">My Listings</h3>
                  <Link href="/list-book">
                    <Button variant="primary" size="sm">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      Add New
                    </Button>
                  </Link>
                </div>
                <div className="space-y-4">
                  {user.myListings.map((book) => (
                    <div key={book.id} className="flex gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                      <img 
                        src={book.image}
                        alt={book.title}
                        className="w-24 h-32 object-cover rounded"
                      />
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h4 className="font-bold text-gray-900 text-lg">{book.title}</h4>
                            <p className="text-sm text-gray-600">{book.author}</p>
                          </div>
                          <Badge variant={book.status === 'Active' ? 'success' : 'default'}>
                            {book.status}
                          </Badge>
                        </div>
                        <div className="flex gap-2 mb-3">
                          <Badge variant="primary" size="sm">{book.listingType}</Badge>
                          <Badge variant="default" size="sm">{book.condition}</Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                          <span className="flex items-center gap-1">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                            {book.views} views
                          </span>
                          <span className="flex items-center gap-1">
                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                            </svg>
                            {book.likes} likes
                          </span>
                        </div>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm">Edit</Button>
                          <Button variant="ghost" size="sm">Delete</Button>
                          <Button variant="primary" size="sm">View</Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {/* Saved Books Tab */}
            {activeTab === 'saved' && (
              <Card className="p-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-6">Saved Books</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  {user.savedBooks.map((book) => (
                    <div key={book.id} className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                      <img 
                        src={book.image}
                        alt={book.title}
                        className="w-full h-48 object-cover rounded mb-3"
                      />
                      <h4 className="font-bold text-gray-900 mb-1">{book.title}</h4>
                      <p className="text-sm text-gray-600 mb-2">{book.author}</p>
                      <p className="text-xs text-gray-500 mb-3">Listed by {book.owner}</p>
                      <div className="flex gap-2">
                        <Button variant="primary" size="sm" className="flex-1">Contact</Button>
                        <Button variant="outline" size="sm">Remove</Button>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {/* Activity Tab */}
            {activeTab === 'activity' && (
              <Card className="p-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-6">Activity History</h3>
                <div className="space-y-4">
                  {user.recentActivity.map((activity) => (
                    <div key={activity.id} className="flex items-start gap-4 p-4 border-l-4 border-blue-500 bg-blue-50 rounded-lg">
                      <div className="text-3xl">{activity.icon}</div>
                      <div className="flex-1">
                        <p className="text-gray-900 font-medium">{activity.text}</p>
                        <p className="text-sm text-gray-500 mt-1">{activity.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Notifications */}
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-900">Notifications</h3>
                <Badge variant="primary">{user.notifications.filter(n => !n.read).length}</Badge>
              </div>
              <div className="space-y-3">
                {user.notifications.map((notification) => (
                  <div 
                    key={notification.id} 
                    className={`p-3 rounded-lg ${notification.read ? 'bg-gray-50' : 'bg-blue-50 border-l-4 border-blue-500'}`}
                  >
                    <p className={`text-sm ${notification.read ? 'text-gray-600' : 'text-gray-900 font-medium'}`}>
                      {notification.text}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">{notification.time}</p>
                  </div>
                ))}
              </div>
              <Button variant="ghost" size="sm" className="w-full mt-4">
                View All Notifications
              </Button>
            </Card>

            {/* Reading Goals */}
            <Card className="p-6 bg-gradient-to-br from-purple-50 to-pink-50">
              <h3 className="text-xl font-bold text-gray-900 mb-4">📊 Reading Goals</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-700 font-medium">Books This Month</span>
                    <span className="text-gray-900 font-bold">3/5</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-gradient-to-r from-purple-600 to-pink-600 h-2 rounded-full" style={{ width: '60%' }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-700 font-medium">Exchanges This Year</span>
                    <span className="text-gray-900 font-bold">15/20</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div className="bg-gradient-to-r from-blue-600 to-purple-600 h-2 rounded-full" style={{ width: '75%' }}></div>
                  </div>
                </div>
              </div>
            </Card>

            {/* Recommendations */}
            <Card className="p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">💡 For You</h3>
              <div className="space-y-3">
                <Link href="/books">
                  <div className="p-3 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors cursor-pointer">
                    <p className="text-sm font-medium text-blue-900">5 new books in your area</p>
                  </div>
                </Link>
                <Link href="/forum">
                  <div className="p-3 bg-green-50 rounded-lg hover:bg-green-100 transition-colors cursor-pointer">
                    <p className="text-sm font-medium text-green-900">3 forum posts match your interests</p>
                  </div>
                </Link>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
