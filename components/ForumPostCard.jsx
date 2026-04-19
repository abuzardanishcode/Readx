'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import Card from './ui/Card';
import Badge from './ui/Badge';
import Button from './ui/Button';

export default function ForumPostCard({ post, onUpdate, session }) {
  const router = useRouter();
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [commenting, setCommenting] = useState(false);
  const [liking, setLiking] = useState(false);

  const [localPost, setLocalPost] = useState(post);

  const handleLike = async () => {
    if (!session) {
      toast('Please login to like posts', { icon: '🔒' });
      router.push('/login');
      return;
    }

    try {
      setLiking(true);
      const res = await fetch(`/api/forum/${post._id}/like`, {
        method: 'POST'
      });

      const data = await res.json();

      if (data.success) {
        setLocalPost(prev => ({
          ...prev,
          likes: data.liked
            ? [...prev.likes, session.user.id]
            : prev.likes.filter(id => id !== session.user.id)
        }));
      } else {
        toast.error(data.error || 'Failed to like post');
      }
    } catch (err) {
      console.error('Like error:', err);
      toast.error('Failed to like post');
    } finally {
      setLiking(false);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();

    if (!session) {
      toast('Please login to comment', { icon: '🔒' });
      router.push('/login');
      return;
    }

    if (!newComment.trim()) {
      toast.error('Comment cannot be empty');
      return;
    }

    try {
      setCommenting(true);

      const res = await fetch(`/api/forum/${post._id}/comment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: newComment })
      });

      const data = await res.json();

      if (data.success) {
        setLocalPost(prev => ({
          ...prev,
          comments: [...prev.comments, data.comment]
        }));
        setNewComment('');
        toast.success('Comment added!');
        if (onUpdate) onUpdate();
      } else {
        toast.error(data.error || 'Failed to add comment');
      }
    } catch (err) {
      console.error('Comment error:', err);
      toast.error('Failed to add comment');
    } finally {
      setCommenting(false);
    }
  };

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

  const isLiked = session && localPost.likes.some(id => id === session.user.id);

  return (
    <Card className="p-6 hover:shadow-lg transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <img
            src={localPost.author.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(localPost.author.name)}&background=random`}
            alt={localPost.author.name}
            className="w-12 h-12 rounded-full border-2 border-gray-200"
          />
          <div>
            <h3 className="font-bold text-gray-900">{localPost.author.name}</h3>
            <p className="text-sm text-gray-500">{getTimeAgo(localPost.createdAt)}</p>
          </div>
        </div>
        <Badge variant={getTypeColor(localPost.type)}>{localPost.type}</Badge>
      </div>

      {/* Content */}
      <h2 className="text-xl font-bold text-gray-900 mb-2">{localPost.title}</h2>
      <p className="text-gray-700 mb-4 whitespace-pre-wrap">{localPost.description}</p>

      {localPost.bookNeeded && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
          <p className="text-sm font-medium text-blue-900">
            <strong>Books Needed:</strong> {localPost.bookNeeded}
          </p>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-4 pt-4 border-t">
        <button
          onClick={handleLike}
          disabled={liking}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${isLiked
            ? 'bg-blue-100 text-blue-600'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
        >
          <svg className="w-5 h-5" fill={isLiked ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
          </svg>
          <span>{localPost.likes.length}</span>
        </button>

        <button
          onClick={() => setShowComments(!showComments)}
          className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          <span>{localPost.comments.length} Comments</span>
        </button>

        <div className="flex items-center gap-2 text-gray-500 text-sm ml-auto">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
          <span>{localPost.views || 0}</span>
        </div>
      </div>

      {/* Comments Section */}
      {showComments && (
        <div className="mt-6 pt-6 border-t">
          <h4 className="font-bold text-gray-900 mb-4">Comments ({localPost.comments.length})</h4>

          {/* Comment Form */}
          {session ? (
            <form onSubmit={handleComment} className="mb-6">
              <div className="flex gap-3">
                <img
                  src={session.user.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(session.user.name)}&background=random`}
                  alt="You"
                  className="w-10 h-10 rounded-full border-2 border-gray-200"
                />
                <div className="flex-1">
                  <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Write a comment..."
                    rows={2}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none resize-none"
                    maxLength={1000}
                  />
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-xs text-gray-500">{newComment.length}/1000</span>
                    <Button
                      type="submit"
                      variant="primary"
                      size="sm"
                      disabled={commenting || !newComment.trim()}
                    >
                      {commenting ? 'Posting...' : 'Post Comment'}
                    </Button>
                  </div>
                </div>
              </div>
            </form>
          ) : (
            <div className="mb-6 p-4 bg-gray-50 border border-gray-200 rounded-lg text-center">
              <p className="text-gray-600 mb-2">Login to join the discussion</p>
              <Button variant="primary" size="sm" onClick={() => router.push('/login')}>
                Login
              </Button>
            </div>
          )}

          {/* Comments List */}
          <div className="space-y-4">
            {!localPost.comments || localPost.comments.length === 0 ? (
              <p className="text-gray-500 text-center py-4">
                No comments yet. Be the first to comment!
              </p>
            ) : (
              localPost.comments.map((comment, index) => {
                console.log(`💬 Comment ${index}:`, comment);

                const user = comment?.user;

                return (
                  <div key={comment._id} className="flex gap-3">
                    <img
                      src={
                        user?.image ||
                        `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'User')}&background=random`
                      }
                      className="w-10 h-10 rounded-full border-2 border-gray-200"
                    />
                    <div className="flex-1 bg-gray-50 rounded-lg p-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-bold text-gray-900">
                          {user?.name || 'Deleted User'}
                        </span>
                        <span className="text-xs text-gray-500">
                          {getTimeAgo(comment.createdAt)}
                        </span>
                      </div>
                      <p className="text-gray-700 whitespace-pre-wrap">
                        {comment.text}
                      </p>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </Card>
  );
}
