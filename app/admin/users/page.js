'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';

export default function UsersManagement() {
  const { data: session, status } = useSession();
  const router = useRouter();

  const [users, setUsers] = useState([]);
  const [summary, setSummary] = useState({
    totalUsers: 0,
    activeUsers: 0,
    suspendedUsers: 0,
    verifiedUsers: 0
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedUser, setSelectedUser] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    } else if (status === 'authenticated') {
      if (session.user.role !== 'admin') {
        toast.error('Access denied - Admin only');
        router.push('/');
      } else {
        fetchUsers();
      }
    }
  }, [status, session, searchQuery, statusFilter]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (statusFilter !== 'all') params.append('status', statusFilter);

      const res = await fetch(`/api/admin/users?${params.toString()}`);
      const data = await res.json();

      if (data.success) {
        setUsers(data.users);
        setSummary(data.summary);
      } else {
        toast.error(data.error || 'Failed to fetch users');
      }
    } catch (err) {
      console.error('Fetch users error:', err);
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const getTimeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + ' years ago';
    
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + ' months ago';
    
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + ' days ago';
    
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + ' hours ago';
    
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + ' minutes ago';
    
    return Math.floor(seconds) + ' seconds ago';
  };

  const handleView = async (user) => {
    try {
      const res = await fetch(`/api/admin/users/${user._id}`);
      const data = await res.json();
      
      if (data.success) {
        setSelectedUser({ ...user, ...data.user });
        setShowModal(true);
      }
    } catch (err) {
      toast.error('Failed to load user details');
    }
  };

  const handleSuspend = async (userId) => {
    if (!confirm('Are you sure you want to suspend this user?')) return;

    try {
      setActionLoading(userId);
      const res = await fetch(`/api/admin/users/${userId}/suspend`, {
        method: 'POST'
      });
      const data = await res.json();

      if (data.success) {
        toast.success('User suspended successfully');
        fetchUsers();
      } else {
        toast.error(data.error || 'Failed to suspend user');
      }
    } catch (err) {
      console.error('Suspend error:', err);
      toast.error('Failed to suspend user');
    } finally {
      setActionLoading(null);
    }
  };

  const handleActivate = async (userId) => {
    try {
      setActionLoading(userId);
      const res = await fetch(`/api/admin/users/${userId}/activate`, {
        method: 'POST'
      });
      const data = await res.json();

      if (data.success) {
        toast.success('User activated successfully');
        fetchUsers();
      } else {
        toast.error(data.error || 'Failed to activate user');
      }
    } catch (err) {
      console.error('Activate error:', err);
      toast.error('Failed to activate user');
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (userId) => {
    if (!confirm('Are you sure you want to delete this user? This will also delete all their books, posts, and comments. This action cannot be undone.')) {
      return;
    }

    try {
      setActionLoading(userId);
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE'
      });
      const data = await res.json();

      if (data.success) {
        toast.success('User deleted successfully');
        fetchUsers();
      } else {
        toast.error(data.error || 'Failed to delete user');
      }
    } catch (err) {
      console.error('Delete error:', err);
      toast.error('Failed to delete user');
    } finally {
      setActionLoading(null);
    }
  };

  const handleVerify = async (userId) => {
    try {
      setActionLoading(userId);
      const res = await fetch(`/api/admin/users/${userId}/verify`, {
        method: 'POST'
      });
      const data = await res.json();

      if (data.success) {
        toast.success('User verified successfully');
        fetchUsers();
      } else {
        toast.error(data.error || 'Failed to verify user');
      }
    } catch (err) {
      console.error('Verify error:', err);
      toast.error('Failed to verify user');
    } finally {
      setActionLoading(null);
    }
  };

  if (status === 'loading' || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-700 font-medium">Loading users...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">User Management</h1>
        <p className="text-gray-600">Manage and monitor all users on the platform</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <Card className="p-4">
          <p className="text-sm text-gray-600 mb-1">Total Users</p>
          <p className="text-3xl font-bold text-gray-900">{summary.totalUsers}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-gray-600 mb-1">Active Users</p>
          <p className="text-3xl font-bold text-green-600">{summary.activeUsers}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-gray-600 mb-1">Suspended</p>
          <p className="text-3xl font-bold text-red-600">{summary.suspendedUsers}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-gray-600 mb-1">Verified Users</p>
          <p className="text-3xl font-bold text-blue-600">{summary.verifiedUsers}</p>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-6 mb-6">
        <div className="grid md:grid-cols-2 gap-4">
          {/* Search */}
          <div className="relative">
            <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search users by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
            />
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
      </Card>

      {/* Users Table */}
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">User</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Books</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Exchanges</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Posts</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Last Active</th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {users.map((user) => (
                <tr key={user._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <img 
                        src={user.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=random`}
                        alt={user.name}
                        className="w-10 h-10 rounded-full"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-gray-900">{user.name}</p>
                          {user.isVerified && (
                            <svg className="w-5 h-5 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                          )}
                          {user.role === 'admin' && (
                            <Badge variant="primary" size="sm">Admin</Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-500">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <Badge variant={user.status === 'active' ? 'success' : 'danger'}>
                      {user.status}
                    </Badge>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                    {user.stats?.booksListed || 0}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                    {user.stats?.exchangesCompleted || 0}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-gray-900">
                    {user.stats?.forumPosts || 0}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {getTimeAgo(user.lastActive)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleView(user)}
                      >
                        View
                      </Button>
                      
                      {!user.isVerified && (
                        <Button 
                          variant="primary" 
                          size="sm"
                          onClick={() => handleVerify(user._id)}
                          disabled={actionLoading === user._id}
                        >
                          {actionLoading === user._id ? 'Verifying...' : 'Verify'}
                        </Button>
                      )}
                      
                      {user.status === 'active' ? (
                        <Button 
                          variant="danger" 
                          size="sm"
                          onClick={() => handleSuspend(user._id)}
                          disabled={actionLoading === user._id}
                        >
                          {actionLoading === user._id ? 'Suspending...' : 'Suspend'}
                        </Button>
                      ) : (
                        <Button 
                          variant="success" 
                          size="sm"
                          onClick={() => handleActivate(user._id)}
                          disabled={actionLoading === user._id}
                        >
                          {actionLoading === user._id ? 'Activating...' : 'Activate'}
                        </Button>
                      )}
                      
                      {user.role !== 'admin' && (
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => handleDelete(user._id)}
                          disabled={actionLoading === user._id}
                          className="text-red-600 hover:bg-red-50"
                        >
                          {actionLoading === user._id ? 'Deleting...' : 'Delete'}
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {users.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500">No users found</p>
            </div>
          )}
        </div>
      </Card>

      {/* User Details Modal */}
      {showModal && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-2xl w-full p-8 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-6">
              <h2 className="text-2xl font-bold">User Details</h2>
              <button 
                onClick={() => setShowModal(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <img 
                  src={selectedUser.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(selectedUser.name)}&background=random`}
                  alt={selectedUser.name}
                  className="w-20 h-20 rounded-full"
                />
                <div>
                  <h3 className="text-xl font-bold">{selectedUser.name}</h3>
                  <p className="text-gray-600">{selectedUser.email}</p>
                  <div className="flex gap-2 mt-2">
                    <Badge variant={selectedUser.status === 'active' ? 'success' : 'danger'}>
                      {selectedUser.status}
                    </Badge>
                    {selectedUser.role === 'admin' && (
                      <Badge variant="primary">Admin</Badge>
                    )}
                  </div>
                </div>
              </div>
              
              {selectedUser.bio && (
                <div className="pt-4 border-t">
                  <p className="text-sm text-gray-600 mb-1">Bio</p>
                  <p className="text-gray-900">{selectedUser.bio}</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                <div>
                  <p className="text-sm text-gray-600">Joined Date</p>
                  <p className="font-semibold">{new Date(selectedUser.createdAt).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Verified</p>
                  <p className="font-semibold">{selectedUser.isVerified ? 'Yes ✓' : 'No'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Books Listed</p>
                  <p className="font-semibold">{selectedUser.stats?.booksListed || 0}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Exchanges</p>
                  <p className="font-semibold">{selectedUser.stats?.exchangesCompleted || 0}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Forum Posts</p>
                  <p className="font-semibold">{selectedUser.stats?.forumPosts || 0}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Forum Comments</p>
                  <p className="font-semibold">{selectedUser.stats?.forumComments || 0}</p>
                </div>
              </div>

              {selectedUser.location && (selectedUser.location.city || selectedUser.location.state) && (
                <div className="pt-4 border-t">
                  <p className="text-sm text-gray-600 mb-1">Location</p>
                  <p className="font-semibold">
                    {selectedUser.location.city && selectedUser.location.city}
                    {selectedUser.location.city && selectedUser.location.state && ', '}
                    {selectedUser.location.state && selectedUser.location.state}
                  </p>
                </div>
              )}
              
              <div className="flex gap-2 pt-4">
                <Button 
                  variant="primary" 
                  className="flex-1"
                  onClick={() => router.push(`/profile/${selectedUser._id}`)}
                >
                  View Full Profile
                </Button>
                <Button variant="outline" onClick={() => setShowModal(false)}>Close</Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
