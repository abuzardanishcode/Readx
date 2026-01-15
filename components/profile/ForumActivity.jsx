'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';

export default function ForumActivity({ posts, comments, isOwnProfile, onUpdate }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('posts');
  const [deleting, setDeleting] = useState(null);

  const getTypeColor = (type) => {
    switch (type) {
      case 'Request': return 'warning';
      case 'Offer': return 'success';
      case 'Discussion': return 'primary';
      default: return 'default';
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

  const handleDeletePost = async (postId) => {
    if (!confirm('Are you sure you want to delete this post? This action cannot be undone.')) {
      return;
    }

    try {
      setDeleting(postId);

      const res = await fetch(`/api/forum/${postId}`, {
        method: 'DELETE'
      });

      const data = await res.json();

      if (data.success) {
        toast.success('Post deleted successfully');
        if (onUpdate) onUpdate();
      } else {
        toast.error(data.error || 'Failed to delete post');
      }
    } catch (err) {
      console.error('Delete post error:', err);
      toast.error('Failed to delete post');
    } finally {
      setDeleting(null);
    }
  };

  const handleViewPost = (postId) => {
    router.push(`/forum#post-${postId}`);
  };

  return (
    <div>
      {/* Tabs */}
      <div className="flex gap-2 border-b mb-6">
        <button
          onClick={() => setActiveTab('posts')}
          className={`px-6 py-3 font-medium transition-colors relative ${
            activeTab === 'posts'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Posts ({posts.length})
        </button>
        <button
          onClick={() => setActiveTab('comments')}
          className={`px-6 py-3 font-medium transition-colors relative ${
            activeTab === 'comments'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Comments ({comments.length})
        </button>
      </div>

      {/* Posts Tab */}
      {activeTab === 'posts' && (
        <div className="space-y-4">
          {posts.length === 0 ? (
            <Card className="p-8 text-center">
              <div className="text-4xl mb-3">📝</div>
              <p className="text-gray-600">
                {isOwnProfile 
                  ? "You haven't created any forum posts yet"
                  : "No forum posts yet"}
              </p>
              {isOwnProfile && (
                <Button
                  variant="primary"
                  className="mt-4"
                  onClick={() => router.push('/forum')}
                >
                  Create Your First Post
                </Button>
              )}
            </Card>
          ) : (
            posts.map((post) => (
              <Card key={post._id} className="p-6 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Badge variant={getTypeColor(post.type)}>{post.type}</Badge>
                      <span className="text-sm text-gray-500">{getTimeAgo(post.createdAt)}</span>
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-2 hover:text-blue-600 cursor-pointer"
                        onClick={() => handleViewPost(post._id)}>
                      {post.title}
                    </h3>
                    <p className="text-gray-600 line-clamp-2 mb-3">
                      {post.description}
                    </p>
                    
                    {/* Stats */}
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                        </svg>
                        {post.likes?.length || 0}
                      </span>
                      <span className="flex items-center gap-1">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                        </svg>
                        {post.comments?.length || 0}
                      </span>
                      <span className="flex items-center gap-1">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        {post.views || 0}
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  {isOwnProfile && (
                    <div className="flex gap-2 ml-4">
                      <button
                        onClick={() => handleViewPost(post._id)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        title="View Post"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDeletePost(post._id)}
                        disabled={deleting === post._id}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                        title="Delete Post"
                      >
                        {deleting === post._id ? (
                          <div className="w-5 h-5 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        )}
                      </button>
                    </div>
                  )}
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      {/* Comments Tab */}
      {activeTab === 'comments' && (
        <div className="space-y-4">
          {comments.length === 0 ? (
            <Card className="p-8 text-center">
              <div className="text-4xl mb-3">💬</div>
              <p className="text-gray-600">
                {isOwnProfile 
                  ? "You haven't commented on any posts yet"
                  : "No comments yet"}
              </p>
              {isOwnProfile && (
                <Button
                  variant="primary"
                  className="mt-4"
                  onClick={() => router.push('/forum')}
                >
                  Join Discussions
                </Button>
              )}
            </Card>
          ) : (
            comments.map((comment) => (
              <Card key={comment._id} className="p-6 hover:shadow-md transition-shadow">
                <div className="mb-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-500">{getTimeAgo(comment.createdAt)}</span>
                  </div>
                  <p className="text-gray-900 mb-3">{comment.text}</p>
                </div>

                {/* Original Post Reference */}
                <div className="border-t pt-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-500">Commented on:</span>
                      <Badge variant={getTypeColor(comment.post.type)} size="sm">
                        {comment.post.type}
                      </Badge>
                    </div>
                  </div>
                  <button
                    onClick={() => handleViewPost(comment.post._id)}
                    className="text-blue-600 hover:underline font-medium mt-2 text-left"
                  >
                    {comment.post.title}
                  </button>
                  <p className="text-sm text-gray-500 mt-1">
                    by {comment.post.author.name}
                  </p>
                </div>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
}
