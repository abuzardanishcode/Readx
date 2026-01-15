'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import ForumPostCard from '@/components/ForumPostCard';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';

export default function ForumPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  
  const [posts, setPosts] = useState([]);
  const [stats, setStats] = useState({
    totalPosts: 0,
    totalMembers: 0,
    totalComments: 0,
    totalViews: 0
  });
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  
  // Create post form
  const [postForm, setPostForm] = useState({
    type: 'Discussion',
    title: '',
    description: '',
    bookNeeded: ''
  });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchPosts();
  }, [filter]);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const typeQuery = filter !== 'All' ? `?type=${filter}` : '';
      const res = await fetch(`/api/forum${typeQuery}`);
      const data = await res.json();

      if (data.success) {
        setPosts(data.posts);
        setStats(data.stats);
      } else {
        toast.error(data.error || 'Failed to load posts');
      }
    } catch (err) {
      console.error('Fetch posts error:', err);
      toast.error('Failed to load forum posts');
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePost = async (e) => {
    e.preventDefault();

    if (!session) {
      toast.error('Please login to create a post');
      router.push('/login');
      return;
    }

    if (!postForm.title.trim() || !postForm.description.trim()) {
      toast.error('Title and description are required');
      return;
    }

    try {
      setCreating(true);

      const res = await fetch('/api/forum', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(postForm)
      });

      const data = await res.json();

      if (data.success) {
        toast.success('Post created successfully! 🎉');
        setShowCreateModal(false);
        setPostForm({
          type: 'Discussion',
          title: '',
          description: '',
          bookNeeded: ''
        });
        fetchPosts();
      } else {
        toast.error(data.error || 'Failed to create post');
      }
    } catch (err) {
      console.error('Create post error:', err);
      toast.error('Failed to create post');
    } finally {
      setCreating(false);
    }
  };

  const handleLoginPrompt = () => {
    toast('Please login to create posts', {
      icon: '🔒',
      duration: 3000
    });
    router.push('/login');
  };

  if (loading && posts.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-700 font-medium">Loading forum...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-purple-50 py-8">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-3">
            Community Forum
          </h1>
          <p className="text-gray-600 text-lg">Connect, share, and discuss books with fellow readers</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="p-4 text-center">
            <div className="text-3xl font-bold text-blue-600">{stats.totalPosts}</div>
            <div className="text-sm text-gray-600">Active Posts</div>
          </Card>
          <Card className="p-4 text-center">
            <div className="text-3xl font-bold text-green-600">{stats.totalMembers}</div>
            <div className="text-sm text-gray-600">Members</div>
          </Card>
          <Card className="p-4 text-center">
            <div className="text-3xl font-bold text-purple-600">{stats.totalComments}</div>
            <div className="text-sm text-gray-600">Comments</div>
          </Card>
          <Card className="p-4 text-center">
            <div className="text-3xl font-bold text-orange-600">{stats.totalViews}</div>
            <div className="text-sm text-gray-600">Views</div>
          </Card>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card className="p-6 sticky top-24">
              <Button 
                variant="primary" 
                className="w-full mb-6"
                onClick={() => session ? setShowCreateModal(true) : handleLoginPrompt()}
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                Create Post
              </Button>

              {!session && (
                <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-sm text-yellow-800 mb-2">
                    <strong>🔒 Login Required</strong>
                  </p>
                  <p className="text-xs text-yellow-700">
                    Login to create posts and join discussions
                  </p>
                </div>
              )}

              <h3 className="font-bold text-gray-900 mb-4">Filter by Type</h3>
              <div className="space-y-2">
                {['All', 'Request', 'Offer', 'Discussion'].map((type) => (
                  <button
                    key={type}
                    onClick={() => setFilter(type)}
                    className={`w-full text-left px-4 py-2 rounded-lg transition-colors ${
                      filter === type
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>

              <div className="mt-8 p-4 bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg">
                <h4 className="font-bold text-gray-900 mb-2">📖 Forum Guidelines</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Be respectful</li>
                  <li>• Stay on topic</li>
                  <li>• No spam</li>
                  <li>• Help others</li>
                </ul>
              </div>
            </Card>
          </div>

          {/* Posts */}
          <div className="lg:col-span-3">
            {posts.length === 0 ? (
              <Card className="p-12 text-center">
                <div className="text-6xl mb-4">💬</div>
                <h3 className="text-2xl font-bold text-gray-700 mb-2">No posts found</h3>
                <p className="text-gray-500 mb-6">
                  {filter === 'All' 
                    ? 'Be the first to start a discussion!'
                    : `No ${filter} posts available`}
                </p>
                {session && (
                  <Button variant="primary" onClick={() => setShowCreateModal(true)}>
                    Create Post
                  </Button>
                )}
              </Card>
            ) : (
              <div className="space-y-6">
                {posts.map((post) => (
                  <ForumPostCard 
                    key={post._id} 
                    post={post} 
                    onUpdate={fetchPosts}
                    session={session}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Create Post Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="max-w-2xl w-full p-8 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Create New Post</h2>
              <button 
                onClick={() => setShowCreateModal(false)} 
                className="text-gray-500 hover:text-gray-700"
                disabled={creating}
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleCreatePost} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Post Type *
                </label>
                <select
                  value={postForm.type}
                  onChange={(e) => setPostForm({ ...postForm, type: e.target.value })}
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                  required
                >
                  <option value="Discussion">Discussion</option>
                  <option value="Request">Request</option>
                  <option value="Offer">Offer</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Title *
                </label>
                <input
                  type="text"
                  value={postForm.title}
                  onChange={(e) => setPostForm({ ...postForm, title: e.target.value })}
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                  placeholder="Enter a descriptive title"
                  maxLength={200}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description *
                </label>
                <textarea
                  value={postForm.description}
                  onChange={(e) => setPostForm({ ...postForm, description: e.target.value })}
                  rows={6}
                  className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none resize-none"
                  placeholder="Describe your post in detail..."
                  maxLength={2000}
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  {postForm.description.length}/2000 characters
                </p>
              </div>

              {postForm.type === 'Request' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Book(s) Needed
                  </label>
                  <input
                    type="text"
                    value={postForm.bookNeeded}
                    onChange={(e) => setPostForm({ ...postForm, bookNeeded: e.target.value })}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
                    placeholder="e.g., Python Programming, The Alchemist"
                  />
                </div>
              )}

              <div className="flex gap-4 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1"
                  disabled={creating}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  className="flex-1"
                  disabled={creating}
                >
                  {creating ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                      Creating...
                    </>
                  ) : (
                    'Create Post'
                  )}
                </Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
