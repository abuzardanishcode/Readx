'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import Badge from './ui/Badge';
import Button from './ui/Button';
import Card from './ui/Card';

export default function BookCard({ book }) {
  const { data: session } = useSession();
  const router = useRouter();
  
  const [likesCount, setLikesCount] = useState(book.likes?.length || 0);
  const [hasLiked, setHasLiked] = useState(false);
  const [isLiking, setIsLiking] = useState(false);

  useEffect(() => {
    // Check if current user has liked this book
    if (session?.user?.id && book.likes) {
      const userIdString = session.user.id.toString();
      const liked = book.likes.some(likeId => {
        const likeIdString = typeof likeId === 'object' && likeId._id 
          ? likeId._id.toString() 
          : likeId.toString();
        return likeIdString === userIdString;
      });
      setHasLiked(liked);
    }
  }, [session, book.likes]);

  const handleLike = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!session) {
      toast.error('Please login to like books');
      setTimeout(() => router.push('/login'), 1500);
      return;
    }

    if (isLiking) return;

    setIsLiking(true);
    
    // Optimistic update
    const previousHasLiked = hasLiked;
    const previousLikesCount = likesCount;
    
    setHasLiked(!hasLiked);
    setLikesCount(hasLiked ? likesCount - 1 : likesCount + 1);

    try {
      const res = await fetch(`/api/books/${book._id}/like`, {
        method: 'POST',
      });

      const data = await res.json();

      if (res.ok && data.success) {
        // Update with actual values from server
        setHasLiked(data.liked);
        setLikesCount(data.likesCount);
        
        if (data.liked) {
          toast.success('Added to favorites! ❤️');
        } else {
          toast('Removed from favorites', {
            icon: '💔',
          });
        }
      } else {
        // Revert on error
        setHasLiked(previousHasLiked);
        setLikesCount(previousLikesCount);
        toast.error(data.error || 'Failed to update like');
      }
    } catch (err) {
      // Revert on error
      setHasLiked(previousHasLiked);
      setLikesCount(previousLikesCount);
      console.error('Like error:', err);
      toast.error('Something went wrong. Please try again.');
    } finally {
      setIsLiking(false);
    }
  };

  const handleViewDetails = (e) => {
    e.preventDefault();
    router.push(`/books/${book._id}`);
  };

  const handleMessage = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!session) {
      toast.error('Please login to message the owner');
      setTimeout(() => router.push('/login'), 1500);
      return;
    }
    
    const ownerId = getOwnerId();
    if (ownerId) {
      router.push(`/messages/${ownerId}`);
    } else {
      toast.error('Owner information not available');
    }
  };

  const handleProfileClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    const ownerId = getOwnerId();
    if (ownerId) {
      router.push(`/profile/${ownerId}`);
    }
  };

  // Helper function to safely get owner ID
  const getOwnerId = () => {
    if (!book.owner) return null;
    
    // If owner is populated (object with _id)
    if (typeof book.owner === 'object' && book.owner._id) {
      return book.owner._id.toString();
    }
    
    // If owner is just an ID string
    if (typeof book.owner === 'string') {
      return book.owner;
    }
    
    return book.owner.toString();
  };

  // Helper function to get owner name
  const getOwnerName = () => {
    if (!book.owner) return 'Unknown';
    
    if (typeof book.owner === 'object' && book.owner.name) {
      return book.owner.name;
    }
    
    return 'Unknown';
  };

  // Helper function to get owner image
  const getOwnerImage = () => {
    const ownerName = getOwnerName();
    
    if (!book.owner) {
      return `https://ui-avatars.com/api/?name=Unknown&background=random`;
    }
    
    if (typeof book.owner === 'object' && book.owner.image) {
      return book.owner.image;
    }
    
    return `https://ui-avatars.com/api/?name=${encodeURIComponent(ownerName)}&background=random`;
  };

  const listingTypeColors = {
    Exchange: 'primary',
    Sell: 'success',
    Donate: 'purple',
  };

  const conditionColors = {
    'New': 'success',
    'Like New': 'primary',
    'Good': 'warning',
    'Fair': 'default',
    'Poor': 'default',
  };

  return (
    <Card className="overflow-hidden group cursor-pointer hover:shadow-xl transition-shadow" onClick={handleViewDetails}>
      {/* Image */}
      <div className="relative h-64 bg-gradient-to-br from-blue-100 to-purple-100 overflow-hidden">
        <img 
          src={book.image || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&h=300&fit=crop'}
          alt={book.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
        />
        <div className="absolute top-3 right-3">
          <button 
            onClick={handleLike}
            disabled={isLiking}
            className="bg-white rounded-full p-2 shadow-lg hover:scale-110 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            title={hasLiked ? 'Unlike' : 'Like'}
          >
            {isLiking ? (
              <div className="w-5 h-5 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin"></div>
            ) : (
              <svg 
                className={`w-5 h-5 transition-colors ${hasLiked ? 'fill-red-500 text-red-500' : 'text-gray-400'}`} 
                fill={hasLiked ? 'currentColor' : 'none'} 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            )}
          </button>
        </div>
        <div className="absolute top-3 left-3 flex gap-2">
          <Badge variant={listingTypeColors[book.listingType]}>
            {book.listingType}
          </Badge>
          {book.isFeatured && (
            <Badge variant="warning">Featured</Badge>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-5">
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1">
            <h3 className="text-xl font-bold text-gray-900 line-clamp-1 group-hover:text-blue-600 transition-colors">
              {book.title}
            </h3>
            <p className="text-sm text-gray-600">by {book.author}</p>
          </div>
        </div>

        <p className="text-gray-700 text-sm mb-4 line-clamp-2">
          {book.description}
        </p>

        {/* Badges */}
        <div className="flex gap-2 mb-4 flex-wrap">
          <Badge variant={conditionColors[book.condition]} size="sm">
            {book.condition}
          </Badge>
          <Badge variant="default" size="sm">
            {book.category}
          </Badge>
        </div>

        {/* Price or Exchange Info */}
        {book.listingType === 'Sell' && book.price && (
          <div className="mb-4">
            <span className="text-2xl font-bold text-green-600">₹{book.price}</span>
          </div>
        )}

        {book.listingType === 'Exchange' && book.exchangePreference && (
          <div className="mb-4 p-3 bg-blue-50 rounded-lg">
            <p className="text-xs text-blue-600 font-semibold mb-1">Looking for:</p>
            <p className="text-sm text-gray-700 line-clamp-1">{book.exchangePreference}</p>
          </div>
        )}

        {book.listingType === 'Donate' && (
          <div className="mb-4 p-3 bg-purple-50 rounded-lg">
            <p className="text-purple-700 font-semibold flex items-center gap-1">
              <span className="text-xl">🎁</span>
              <span className="text-sm">Free Donation</span>
            </p>
          </div>
        )}

        {/* Owner Info */}
        <div 
          onClick={handleProfileClick}
          className="flex items-center gap-3 mb-4 pb-4 border-b hover:bg-gray-50 p-2 rounded-lg transition-colors cursor-pointer"
        >
          <img 
            src={getOwnerImage()}
            alt={getOwnerName()}
            className="w-10 h-10 rounded-full border-2 border-gray-200"
          />
          <div className="flex-1">
            <p className="text-sm font-semibold text-gray-900">{getOwnerName()}</p>
            <p className="text-xs text-gray-500 flex items-center gap-1">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              </svg>
              {book.location?.city || 'Location not set'}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Button 
            variant="primary" 
            size="sm" 
            className="flex-1"
            onClick={handleViewDetails}
          >
            View Details
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            className="flex-1"
            onClick={handleMessage}
          >
            Message
          </Button>
        </div>

        {/* Footer Stats */}
        <div className="flex items-center justify-between mt-4 pt-4 border-t text-sm text-gray-500">
          <span className="flex items-center gap-1">
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" />
            </svg>
            {likesCount} {likesCount === 1 ? 'like' : 'likes'}
          </span>
          <span className="flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            {book.views || 0} {book.views === 1 ? 'view' : 'views'}
          </span>
        </div>
        {book.distance !== undefined && (
          <div className="mt-3 pt-3 border-t border-gray-200">
            <div className="flex items-center justify-center gap-2 text-blue-600">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span className="text-sm font-medium">
                {book.distance < 1000 
                  ? `${Math.round(book.distance)} m away`
                  : `${(book.distance / 1000).toFixed(1)} km away`
                }
              </span>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
}
