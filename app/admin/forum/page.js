'use client';

import { useState } from 'react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';

const FORUM_POSTS_DATA = [
  {
    id: '1',
    type: 'Discussion',
    title: 'Best Science Fiction Books of 2024?',
    description: 'What are your top sci-fi recommendations from this year? I\'ve read "Project Hail Mary" and loved it. Looking for similar vibes!',
    user: { 
      name: 'Ananya Gupta', 
      email: 'ananya@example.com',
      avatar: 'https://ui-avatars.com/api/?name=Ananya+Gupta&background=FFC107&color=000'
    },
    status: 'approved',
    isPinned: true,
    likes: 28,
    comments: 12,
    views: 245,
    createdAt: '2025-10-28T10:00:00',
    lastActivity: '2025-11-01T14:30:00'
  },
  {
    id: '2',
    type: 'Request',
    title: 'Looking for Python Programming Books',
    description: 'Hi everyone! I\'m a beginner trying to learn Python. Looking for books like "Python Crash Course" or "Automate the Boring Stuff". Willing to exchange or buy.',
    bookNeeded: 'Python for Beginners, Python Crash Course',
    user: { 
      name: 'Rahul Verma', 
      email: 'rahul@example.com',
      avatar: 'https://ui-avatars.com/api/?name=Rahul+Verma&background=0D8ABC&color=fff'
    },
    status: 'pending',
    isPinned: false,
    likes: 12,
    comments: 5,
    views: 89,
    createdAt: '2025-11-01T09:00:00',
    lastActivity: '2025-11-01T15:20:00'
  },
  {
    id: '3',
    type: 'Offer',
    title: 'Giving Away Business Books Collection',
    description: 'Moving to a new city and need to lighten my collection. I have around 15 business and self-help books including "Zero to One", "The Lean Startup", and more. Free to good homes!',
    user: { 
      name: 'Sneha Reddy', 
      email: 'sneha@example.com',
      avatar: 'https://ui-avatars.com/api/?name=Sneha+Reddy&background=6F42C1&color=fff'
    },
    status: 'approved',
    isPinned: false,
    likes: 45,
    comments: 18,
    views: 412,
    createdAt: '2025-10-30T12:00:00',
    lastActivity: '2025-11-01T16:00:00'
  },
  {
    id: '4',
    type: 'Discussion',
    title: 'SPAM: Buy cheap books here!!!',
    description: 'Check out our amazing deals on books. Click here to get 90% discount! www.suspicious-site.com',
    user: { 
      name: 'Spammer123', 
      email: 'spam@example.com',
      avatar: 'https://ui-avatars.com/api/?name=Spammer&background=DC3545&color=fff'
    },
    status: 'flagged',
    isPinned: false,
    likes: 0,
    comments: 0,
    views: 15,
    createdAt: '2025-11-01T16:30:00',
    lastActivity: '2025-11-01T16:30:00'
  }
];

export default function ForumManagement() {
  const [posts, setPosts] = useState(FORUM_POSTS_DATA);
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPost, setSelectedPost] = useState(null);
  const [showModal, setShowModal] = useState(false);

  // Filter posts
  const filteredPosts = posts.filter(post => {
    const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         post.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || post.status === statusFilter;
    const matchesType = typeFilter === 'all' || post.type === typeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  // CRUD Operations
  const handleApprove = async (postId) => {
    // API: await fetch(`/api/admin/forum/${postId}/approve`, { method: 'POST' });
    setPosts(posts.map(p => 
      p.id === postId ? { ...p, status: 'approved' } : p
    ));
    alert('Post approved successfully!');
  };

  const handleReject = async (postId) => {
    const reason = prompt('Enter rejection reason:');
    if (!reason) return;
    
    // API: await fetch(`/api/admin/forum/${postId}/reject`, { 
    //   method: 'POST', 
    //   body: JSON.stringify({ reason }) 
    // });
    
    setPosts(posts.map(p => 
      p.id === postId ? { ...p, status: 'rejected' } : p
    ));
    alert(`Post rejected. Reason: ${reason}`);
  };

  const handleDelete = async (postId) => {
    if (!confirm('Are you sure you want to delete this post permanently?')) return;
    
    // API: await fetch(`/api/admin/forum/${postId}`, { method: 'DELETE' });
    setPosts(posts.filter(p => p.id !== postId));
    alert('Post deleted successfully!');
  };

  const handlePin = async (postId) => {
    // API: await fetch(`/api/admin/forum/${postId}/pin`, { method: 'POST' });
    setPosts(posts.map(p => 
      p.id === postId ? { ...p, isPinned: !p.isPinned } : p
    ));
    alert('Post pin status updated!');
  };

  const handleFlag = async (postId) => {
    // API: await fetch(`/api/admin/forum/${postId}/flag`, { method: 'POST' });
    setPosts(posts.map(p => 
      p.id === postId ? { ...p, status: 'flagged' } : p
    ));
    alert('Post flagged for review!');
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Forum Management</h1>
        <p className="text-gray-600">Monitor and moderate community forum posts</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
        <Card className="p-4">
          <p className="text-sm text-gray-600 mb-1">Total Posts</p>
          <p className="text-3xl font-bold text-gray-900">{posts.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-gray-600 mb-1">Approved</p>
          <p className="text-3xl font-bold text-green-600">
            {posts.filter(p => p.status === 'approved').length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-gray-600 mb-1">Pending</p>
          <p className="text-3xl font-bold text-orange-600">
            {posts.filter(p => p.status === 'pending').length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-gray-600 mb-1">Flagged</p>
          <p className="text-3xl font-bold text-red-600">
            {posts.filter(p => p.status === 'flagged').length}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-gray-600 mb-1">Pinned</p>
          <p className="text-3xl font-bold text-blue-600">
            {posts.filter(p => p.isPinned).length}
          </p>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-6 mb-6">
        <div className="grid md:grid-cols-3 gap-4">
          <div className="relative">
            <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Search posts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
          >
            <option value="all">All Status</option>
            <option value="approved">Approved</option>
            <option value="pending">Pending</option>
            <option value="flagged">Flagged</option>
            <option value="rejected">Rejected</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
          >
            <option value="all">All Types</option>
            <option value="Discussion">Discussion</option>
            <option value="Request">Request</option>
            <option value="Offer">Offer</option>
          </select>
        </div>
      </Card>

      {/* Posts List */}
      <div className="space-y-4">
        {filteredPosts.map((post) => (
          <Card key={post.id} className="p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-start gap-4">
              <img 
                src={post.user.avatar}
                alt={post.user.name}
                className="w-12 h-12 rounded-full"
              />
              
              <div className="flex-1">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant={
                        post.type === 'Request' ? 'warning' :
                        post.type === 'Offer' ? 'success' : 'primary'
                      } size="sm">
                        {post.type}
                      </Badge>
                      <Badge variant={
                        post.status === 'approved' ? 'success' :
                        post.status === 'flagged' ? 'danger' :
                        post.status === 'pending' ? 'warning' : 'default'
                      } size="sm">
                        {post.status}
                      </Badge>
                      {post.isPinned && (
                        <Badge variant="primary" size="sm">
                          📌 Pinned
                        </Badge>
                      )}
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{post.title}</h3>
                    <p className="text-gray-700 mb-3 line-clamp-2">{post.description}</p>
                    
                    {post.bookNeeded && (
                      <div className="p-3 bg-blue-50 rounded-lg mb-3 border-l-4 border-blue-500">
                        <p className="text-sm text-blue-600 font-semibold mb-1">Looking for:</p>
                        <p className="text-sm text-gray-700">{post.bookNeeded}</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 mb-3">
                  <span className="font-semibold text-gray-900">{post.user.name}</span>
                  <span className="text-gray-500">•</span>
                  <span className="text-sm text-gray-500">
                    {new Date(post.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div className="flex items-center gap-6 text-sm text-gray-600 mb-4">
                  <span className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                    </svg>
                    {post.likes} likes
                  </span>
                  <span className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                    {post.comments} comments
                  </span>
                  <span className="flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                    {post.views} views
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {post.status === 'pending' && (
                    <>
                      <Button 
                        variant="success" 
                        size="sm"
                        onClick={() => handleApprove(post.id)}
                      >
                        Approve
                      </Button>
                      <Button 
                        variant="danger" 
                        size="sm"
                        onClick={() => handleReject(post.id)}
                      >
                        Reject
                      </Button>
                    </>
                  )}
                  {post.status !== 'flagged' && (
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleFlag(post.id)}
                    >
                      Flag
                    </Button>
                  )}
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => handlePin(post.id)}
                  >
                    {post.isPinned ? 'Unpin' : 'Pin'}
                  </Button>
                  <Button 
                    variant="primary" 
                    size="sm"
                    onClick={() => {
                      setSelectedPost(post);
                      setShowModal(true);
                    }}
                  >
                    View Details
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={() => handleDelete(post.id)}
                    className="text-red-600 hover:bg-red-50"
                  >
                    Delete
                  </Button>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Post Details Modal */}
      {showModal && selectedPost && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-3xl w-full p-8 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-6">
              <h2 className="text-2xl font-bold">Post Details</h2>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-700">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center gap-3 mb-4">
                <img 
                  src={selectedPost.user.avatar}
                  alt={selectedPost.user.name}
                  className="w-16 h-16 rounded-full"
                />
                <div>
                  <h3 className="font-bold text-lg">{selectedPost.user.name}</h3>
                  <p className="text-sm text-gray-600">{selectedPost.user.email}</p>
                </div>
              </div>

              <div className="flex gap-2">
                <Badge variant="primary">{selectedPost.type}</Badge>
                <Badge variant={selectedPost.status === 'approved' ? 'success' : 'warning'}>
                  {selectedPost.status}
                </Badge>
                {selectedPost.isPinned && <Badge variant="primary">📌 Pinned</Badge>}
              </div>

              <div>
                <h3 className="text-xl font-bold mb-2">{selectedPost.title}</h3>
                <p className="text-gray-700">{selectedPost.description}</p>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 border-t">
                <div>
                  <p className="text-sm text-gray-600">Likes</p>
                  <p className="text-2xl font-bold text-gray-900">{selectedPost.likes}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Comments</p>
                  <p className="text-2xl font-bold text-gray-900">{selectedPost.comments}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Views</p>
                  <p className="text-2xl font-bold text-gray-900">{selectedPost.views}</p>
                </div>
              </div>

              <div className="pt-4 border-t">
                <p className="text-sm text-gray-600">Created: {new Date(selectedPost.createdAt).toLocaleString()}</p>
                <p className="text-sm text-gray-600">Last Activity: {new Date(selectedPost.lastActivity).toLocaleString()}</p>
              </div>
              
              <div className="flex gap-2 pt-4">
                <Button variant="outline" onClick={() => setShowModal(false)}>Close</Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
