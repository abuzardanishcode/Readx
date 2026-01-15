'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import Link from 'next/link';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import ForumActivity from '@/components/profile/ForumActivity';

export default function ProfilePage({ params }) {
  const { data: session } = useSession();
  const router = useRouter();

  const [userId, setUserId] = useState(null);
  const [user, setUser] = useState(null);
  const [books, setBooks] = useState([]);
  const [forumPosts, setForumPosts] = useState([]);
  const [forumComments, setForumComments] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('books');
  const [bookFilter, setBookFilter] = useState('all');

  // Extract ID from params
  useEffect(() => {
    const getParams = async () => {
      const resolvedParams = await params;
      setUserId(resolvedParams.id);
    };
    getParams();
  }, [params]);

  // Fetch user profile when userId is available
  useEffect(() => {
    if (userId) {
      fetchUserProfile();
    }
  }, [userId]);

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Available':
        return <Badge variant="success">Approved</Badge>;
      case 'Pending':
        return <Badge variant="warning">Pending Review</Badge>;
      case 'Rejected':
        return <Badge variant="danger">Rejected</Badge>;
      case 'Sold':
      case 'Exchanged':
      case 'Donated':
        return <Badge variant="default">{status}</Badge>;
      default:
        return <Badge variant="default">{status}</Badge>;
    }
  };

  // Add this helper to handle book deletion
  const handleDeleteBook = async (bookId) => {
    if (!confirm('Are you sure you want to delete this listing?')) return;

    try {
      const res = await fetch(`/api/books/${bookId}`, { method: 'DELETE' });
      const data = await res.json();

      if (data.success) {
        toast.success('Listing deleted successfully');
        fetchUserProfile(); // Refresh the profile
      } else {
        toast.error(data.error || 'Failed to delete listing');
      }
    } catch (err) {
      toast.error('Failed to delete listing');
    }
  };

  const fetchUserProfile = async () => {
    if (!userId) return;

    try {
      setLoading(true);
      console.log('Fetching profile for user:', userId);

      const res = await fetch(`/api/users/${userId}`);
      const data = await res.json();

      console.log('Profile response:', data);

      if (data.success) {
        setUser(data.user);
        setBooks(data.books);
        setForumPosts(data.forumPosts || []);
        setForumComments(data.forumComments || []);
        setStats(data.stats);
      } else {
        toast.error(data.error || 'User not found');
        // If forbidden or not found, redirect
        if (res.status === 403 || res.status === 404) {
          router.push('/books');
        }
      }
    } catch (err) {
      console.error('Profile fetch error:', err);
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, index) => (
      <svg
        key={index}
        className={`w-5 h-5 ${index < Math.floor(rating) ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
        viewBox="0 0 20 20"
      >
        <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
      </svg>
    ));
  };

  const getJoinedDate = (createdAt) => {
    if (!createdAt) return 'Recently';
    const date = new Date(createdAt);
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  const getUserAvatar = () => {
    if (user?.image) return user.image;
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=0D8ABC&color=fff&size=200`;
  };

  const isOwnProfile = session?.user?.id && user?._id &&
    session.user.id.toString() === user._id.toString();

  const isAdmin = session?.user?.role === 'admin';

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-700 font-medium">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="p-8 max-w-md text-center">
          <div className="text-6xl mb-4">👤</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">User Not Found</h2>
          <p className="text-gray-600 mb-6">The user you&apos;re looking for doesn&apos;t exist.</p>
          <Button variant="primary" onClick={() => router.push('/books')}>
            Back to Books
          </Button>
        </Card>
      </div>
    );
  }

  // Check if user is suspended and viewer has no permission to see
  if (user.status === 'suspended' && !isOwnProfile && !isAdmin) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-red-50 flex items-center justify-center py-12 px-4">
        <Card className="p-8 max-w-md text-center">
          <div className="text-6xl mb-4">🚫</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Profile Not Available</h2>
          <p className="text-gray-600 mb-6">
            This user profile is currently unavailable and cannot be viewed at this time.
          </p>
          <Button variant="primary" onClick={() => router.push('/books')}>
            Back to Books
          </Button>
        </Card>
      </div>
    );
  }

  const badges = [];
  if (user.isVerified) {
    badges.push({ name: 'Verified User', icon: '✓', color: 'success' });
  }
  // Show suspended badge only to owner and admin
  if (user.status === 'suspended' && (isOwnProfile || isAdmin)) {
    badges.push({ name: 'Account Suspended', icon: '🚫', color: 'danger' });
  }
  if (stats?.exchangesCompleted >= 10) {
    badges.push({ name: 'Top Trader', icon: '⭐', color: 'warning' });
  }
  if (stats?.responseRate >= 90) {
    badges.push({ name: 'Quick Responder', icon: '⚡', color: 'primary' });
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 py-8">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          {/* Suspended Warning Banner - Only visible to owner and admin */}
          {user.status === 'suspended' && (isOwnProfile || isAdmin) && (
            <Card className="p-6 mb-6 bg-gradient-to-r from-red-50 to-orange-50 border-2 border-red-200">
              <div className="flex items-start gap-4">
                <div className="text-4xl">⚠️</div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-red-900 mb-2">
                    {isOwnProfile ? 'Your Account is Suspended' : 'This Account is Suspended'}
                  </h3>
                  <p className="text-red-800 mb-3">
                    {isOwnProfile
                      ? 'Your account has been suspended. Your profile, listings, and forum posts are hidden from other users. You cannot create new content or interact with others.'
                      : 'This user account is currently suspended. Their content is hidden from public view.'}
                  </p>
                  {isOwnProfile && (
                    <div className="flex gap-3">
                      <Button
                        variant="danger"
                        onClick={() => router.push('/suspended')}
                      >
                        Learn More
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => window.location.href = 'mailto:support@readx.com?subject=Account Suspension Appeal'}
                      >
                        Contact Support
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          )}

          {/* Profile Header */}
          <Card className="p-8 mb-6">
            <div className="flex flex-col md:flex-row gap-8">
              {/* Avatar and Basic Info */}
              <div className="flex flex-col items-center md:items-start">
                <div className="relative">
                  <img
                    src={getUserAvatar()}
                    alt={user.name}
                    className={`w-32 h-32 rounded-full border-4 mb-4 ${user.status === 'suspended' ? 'border-red-500 opacity-75' : 'border-blue-500'
                      }`}
                  />
                  {user.status === 'suspended' && (isOwnProfile || isAdmin) && (
                    <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-red-500 text-white text-xs px-3 py-1 rounded-full font-bold">
                      SUSPENDED
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap gap-2 justify-center md:justify-start">
                  {badges.map((badge, index) => (
                    <Badge key={index} variant={badge.color} size="sm">
                      {badge.icon} {badge.name}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* User Details */}
              <div className="flex-1">
                <div className="flex flex-col md:flex-row justify-between items-start mb-4">
                  <div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">{user.name}</h1>
                    {user.bio && (
                      <p className="text-gray-600 mb-3 max-w-2xl">{user.bio}</p>
                    )}
                    <div className="flex items-center gap-2 text-gray-600 mb-2">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      {user.email}
                    </div>
                    {user.location?.city && (
                      <div className="flex items-center gap-2 text-gray-600 mb-2">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        {user.location.city}, {user.location.state}
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-gray-600">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      Member since {getJoinedDate(user.createdAt)}
                    </div>
                  </div>

                  {/* Action Buttons - Hide for suspended users except admin */}
                  {!isOwnProfile && session && user.status !== 'suspended' && (
                    <div className="flex gap-3 mt-4 md:mt-0">
                      <Link href={`/messages/${user._id}`}>
                        <Button variant="primary">
                          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                          </svg>
                          Message
                        </Button>
                      </Link>
                    </div>
                  )}

                  {isOwnProfile && (
                    <div className="mt-4 md:mt-0">
                      <Link href="/profile/edit">
                        <Button variant="outline">
                          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                          Edit Profile
                        </Button>
                      </Link>
                    </div>
                  )}
                </div>

                {/* Stats Grid */}
                {stats && (
                  <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mt-6">
                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">{stats.booksListed}</div>
                      <div className="text-sm text-gray-600">Total Books</div>
                    </div>
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">{stats.activeListings}</div>
                      <div className="text-sm text-gray-600">Approved</div>
                    </div>
                    {isOwnProfile && (
                      <>
                        <div className="text-center p-3 bg-orange-50 rounded-lg">
                          <div className="text-2xl font-bold text-orange-600">{stats.pendingListings || 0}</div>
                          <div className="text-sm text-gray-600">Pending</div>
                        </div>
                        <div className="text-center p-3 bg-red-50 rounded-lg">
                          <div className="text-2xl font-bold text-red-600">{stats.rejectedListings || 0}</div>
                          <div className="text-sm text-gray-600">Rejected</div>
                        </div>
                      </>
                    )}
                    <div className="text-center p-3 bg-purple-50 rounded-lg">
                      <div className="text-2xl font-bold text-purple-600">{stats.exchangesCompleted}</div>
                      <div className="text-sm text-gray-600">Exchanged</div>
                    </div>
                    {!isOwnProfile && (
                      <div className="text-center p-3 bg-indigo-50 rounded-lg">
                        <div className="text-2xl font-bold text-indigo-600">{stats.totalViews}</div>
                        <div className="text-sm text-gray-600">Views</div>
                      </div>
                    )}
                    <div className="text-center p-3 bg-pink-50 rounded-lg">
                      <div className="text-2xl font-bold text-pink-600">{stats.forumPosts || 0}</div>
                      <div className="text-sm text-gray-600">Forum Posts</div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Social Links */}
            {user.socialLinks && Object.values(user.socialLinks).some(link => link) && (
              <div className="mt-6 pt-6 border-t">
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium text-gray-700">Connect:</span>
                  {user.socialLinks.facebook && (
                    <a href={user.socialLinks.facebook} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-700">
                      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                      </svg>
                    </a>
                  )}
                  {user.socialLinks.twitter && (
                    <a href={user.socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-500">
                      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
                      </svg>
                    </a>
                  )}
                  {user.socialLinks.linkedin && (
                    <a href={user.socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="text-blue-700 hover:text-blue-800">
                      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                      </svg>
                    </a>
                  )}
                  {user.socialLinks.instagram && (
                    <a href={user.socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="text-pink-600 hover:text-pink-700">
                      <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                      </svg>
                    </a>
                  )}
                </div>
              </div>
            )}
          </Card>

          {/* Tabs */}
          <div className="mb-6">
            <div className="flex gap-2 border-b bg-white rounded-t-lg">
              <button
                onClick={() => setActiveTab('books')}
                className={`px-6 py-3 font-medium transition-colors relative ${activeTab === 'books'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                  }`}
              >
                📚 Books ({books.length})
              </button>
              <button
                onClick={() => setActiveTab('forum')}
                className={`px-6 py-3 font-medium transition-colors relative ${activeTab === 'forum'
                    ? 'text-blue-600 border-b-2 border-blue-600'
                    : 'text-gray-600 hover:text-gray-900'
                  }`}
              >
                💬 Forum Activity ({(forumPosts.length + forumComments.length)})
              </button>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Left Column - Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Books Tab */}
               {activeTab === 'books' && (
                <>
                  <Card className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <span>📚</span>
                        {isOwnProfile ? 'My Listings' : 'Active Listings'}
                      </h2>
                      {isOwnProfile && (
                        <Link href="/list-book">
                          <Button variant="primary" size="sm">
                            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            Add New
                          </Button>
                        </Link>
                      )}
                    </div>

                    {/* Filter tabs for own profile */}
                    {isOwnProfile && (
                      <div className="flex gap-2 mb-4 flex-wrap">
                        <button
                          onClick={() => setBookFilter('all')}
                          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                            bookFilter === 'all'
                              ? 'bg-blue-600 text-white'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          All ({books.length})
                        </button>
                        <button
                          onClick={() => setBookFilter('Available')}
                          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                            bookFilter === 'Available'
                              ? 'bg-green-600 text-white'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          Approved ({books.filter(b => b.status === 'Available').length})
                        </button>
                        <button
                          onClick={() => setBookFilter('Pending')}
                          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                            bookFilter === 'Pending'
                              ? 'bg-orange-600 text-white'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          Pending ({books.filter(b => b.status === 'Pending').length})
                        </button>
                        <button
                          onClick={() => setBookFilter('Rejected')}
                          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                            bookFilter === 'Rejected'
                              ? 'bg-red-600 text-white'
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                        >
                          Rejected ({books.filter(b => b.status === 'Rejected').length})
                        </button>
                      </div>
                    )}

                    {books.filter(book => bookFilter === 'all' || book.status === bookFilter).length > 0 ? (
                      <div className="grid md:grid-cols-2 gap-4">
                        {books
                          .filter(book => bookFilter === 'all' || book.status === bookFilter)
                          .map((book) => (
                          <div key={book._id} className="relative">
                            <Link href={`/books/${book._id}`}>
                              <div className="flex gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer">
                                <img 
                                  src={book.image || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=200&h=300&fit=crop'}
                                  alt={book.title}
                                  className="w-20 h-28 object-cover rounded"
                                />
                                <div className="flex-1">
                                  <div className="flex items-start justify-between mb-1">
                                    <h3 className="font-bold text-gray-900 line-clamp-1 flex-1">{book.title}</h3>
                                    {isOwnProfile && getStatusBadge(book.status)}
                                  </div>
                                  <p className="text-sm text-gray-600 mb-2 line-clamp-1">{book.author}</p>
                                  <div className="flex gap-2 flex-wrap mb-2">
                                    <Badge variant="primary" size="sm">{book.listingType}</Badge>
                                    <Badge variant="default" size="sm">{book.condition}</Badge>
                                  </div>
                                  {book.price && (
                                    <p className="text-green-600 font-bold">₹{book.price}</p>
                                  )}
                                </div>
                              </div>
                            </Link>

                            {/* Rejection Reason */}
                            {isOwnProfile && book.status === 'Rejected' && book.rejectionReason && (
                              <div className="mt-2 bg-red-50 border border-red-200 rounded-lg p-3">
                                <p className="text-xs font-semibold text-red-800 mb-1">
                                  ❌ Rejection Reason:
                                </p>
                                <p className="text-sm text-red-700 mb-3">{book.rejectionReason}</p>
                                <div className="flex gap-2">
                                  <Link href={`/books/${book._id}/edit`} className="flex-1">
                                    <Button variant="primary" size="sm" className="w-full">
                                      Edit & Resubmit
                                    </Button>
                                  </Link>
                                  <Button 
                                    variant="outline" 
                                    size="sm"
                                    onClick={() => handleDeleteBook(book._id)}
                                    className="text-red-600 hover:bg-red-50"
                                  >
                                    Delete
                                  </Button>
                                </div>
                              </div>
                            )}

                            {/* Pending Notice */}
                            {isOwnProfile && book.status === 'Pending' && (
                              <div className="mt-2 bg-orange-50 border border-orange-200 rounded-lg p-3">
                                <p className="text-sm text-orange-700 flex items-center gap-2">
                                  <span>⏳</span>
                                  Your listing is under review by our team.
                                </p>
                              </div>
                            )}

                            {/* Action buttons for own listings */}
                            {isOwnProfile && book.status !== 'Rejected' && (
                              <div className="mt-2 flex gap-2">
                                <Link href={`/books/${book._id}/edit`} className="flex-1">
                                  <Button variant="outline" size="sm" className="w-full">
                                    Edit
                                  </Button>
                                </Link>
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={() => handleDeleteBook(book._id)}
                                  className="text-red-600 hover:bg-red-50"
                                >
                                  Delete
                                </Button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-12">
                        <div className="text-6xl mb-4">📚</div>
                        <p className="text-gray-500">
                          {bookFilter === 'all' ? 'No listings yet' : `No ${bookFilter.toLowerCase()} listings`}
                        </p>
                        {isOwnProfile && user.status !== 'suspended' && (
                          <Link href="/list-book">
                            <Button variant="primary" className="mt-4">
                              List Your First Book
                            </Button>
                          </Link>
                        )}
                      </div>
                    )}
                  </Card>

                  {/* Reviews Section - Coming Soon */}
                  <Card className="p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <span>⭐</span>
                        Reviews
                      </h2>
                      <div className="flex items-center gap-2">
                        {renderStars(stats?.rating || 0)}
                        <span className="font-bold text-gray-900 ml-2">{stats?.rating || 0}</span>
                      </div>
                    </div>

                    <div className="text-center py-12 bg-gray-50 rounded-lg">
                      <div className="text-4xl mb-3">🔜</div>
                      <p className="text-gray-500 font-medium">Reviews coming soon!</p>
                      <p className="text-sm text-gray-400 mt-1">Review system will be available in the next update</p>
                    </div>
                  </Card>
                </>
              )}

              {/* Forum Tab */}
              {activeTab === 'forum' && (
                <Card className="p-6">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <span>💬</span>
                    Forum Activity
                  </h2>
                  <ForumActivity
                    posts={forumPosts}
                    comments={forumComments}
                    isOwnProfile={isOwnProfile}
                    onUpdate={fetchUserProfile}
                  />
                </Card>
              )}
            </div>

            {/* Right Column - Info */}
            <div className="space-y-6">
              {/* Trust & Safety */}
              <Card className={`p-6 ${user.status === 'suspended' && (isOwnProfile || isAdmin)
                  ? 'bg-gradient-to-br from-red-50 to-orange-50'
                  : 'bg-gradient-to-br from-green-50 to-blue-50'
                }`}>
                <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <span>🛡️</span>
                  Trust & Safety
                </h3>

                <div className="space-y-3">
                  {user.status === 'suspended' && (isOwnProfile || isAdmin) ? (
                    <div className="flex items-center gap-2 text-red-600">
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                      </svg>
                      <span className="text-sm font-medium">Account Suspended</span>
                    </div>
                  ) : (
                    <>
                      {user.isVerified ? (
                        <div className="flex items-center gap-2 text-green-600">
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                          <span className="text-sm font-medium">Email Verified</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-gray-400">
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                          </svg>
                          <span className="text-sm font-medium">Email Not Verified</span>
                        </div>
                      )}

                      {stats?.exchangesCompleted > 0 && (
                        <div className="flex items-center gap-2 text-green-600">
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                          </svg>
                          <span className="text-sm font-medium">Trusted Trader</span>
                        </div>
                      )}

                      <div className="flex items-center gap-2 text-blue-600">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        <span className="text-sm font-medium">Active Member</span>
                      </div>
                    </>
                  )}
                </div>

                <div className={`mt-4 pt-4 border-t ${user.status === 'suspended' ? 'border-red-200' : 'border-green-200'
                  }`}>
                  <p className="text-xs text-gray-600">
                    {user.status === 'suspended'
                      ? isOwnProfile
                        ? 'Your account is suspended. Contact support if you believe this is an error.'
                        : 'This account is currently suspended and cannot interact with the platform.'
                      : user.isVerified
                        ? 'This user has verified their email and has a good track record on ReadX.'
                        : 'This user is new to ReadX. Exercise caution when transacting.'}
                  </p>
                </div>
              </Card>

              {/* User Stats Card */}
              {stats && (
                <Card className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <span>📊</span>
                    Statistics
                  </h3>

                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Response Rate</span>
                      <span className="font-bold text-gray-900">{stats.responseRate}%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Avg Response Time</span>
                      <span className="font-bold text-gray-900">{stats.responseTime}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Success Rate</span>
                      <span className="font-bold text-green-600">
                        {stats.booksListed > 0
                          ? Math.round((stats.exchangesCompleted / stats.booksListed) * 100)
                          : 0}%
                      </span>
                    </div>
                  </div>
                </Card>
              )}

              {/* Report User - Hide for suspended users */}
              {!isOwnProfile && session && user.status !== 'suspended' && (
                <Card className="p-6">
                  <Button
                    variant="outline"
                    className="w-full text-red-600 border-red-300 hover:bg-red-50"
                    onClick={() => toast.error('Report feature coming soon')}
                  >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    Report User
                  </Button>
                </Card>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
