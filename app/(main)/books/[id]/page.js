'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import Link from 'next/link';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';

export default function BookDetailPage({ params }) {
  const { data: session } = useSession();
  const router = useRouter();
  const [bookId, setBookId] = useState(null);
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hasLiked, setHasLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [isLiking, setIsLiking] = useState(false);

  // Extract ID from params (handle Promise in Next.js 13+)
  useEffect(() => {
    const getParams = async () => {
      const resolvedParams = await params;
      setBookId(resolvedParams.id);
    };
    getParams();
  }, [params]);

  // Fetch book when bookId is available
  useEffect(() => {
    if (bookId) {
      fetchBook();
    }
  }, [bookId]);

  useEffect(() => {
    // Check if current user has liked this book
    if (session?.user?.id && book?.likes) {
      const userIdString = session.user.id.toString();
      const liked = book.likes.some(likeId => likeId.toString() === userIdString);
      setHasLiked(liked);
      setLikesCount(book.likes.length);
    } else if (book?.likes) {
      setLikesCount(book.likes.length);
    }
  }, [session, book?.likes]);

  const fetchBook = async () => {
    if (!bookId) return;
    
    try {
      setLoading(true);
      
      console.log('Fetching book with ID:', bookId);
      
      // Fetch book details
      const res = await fetch(`/api/books/${bookId}`);
      const data = await res.json();

      console.log('Book fetch response:', data);

      if (data.success && data.book) {
        setBook(data.book);
        // Increment view count (don't await, fire and forget)
        fetch(`/api/books/${bookId}/view`, { method: 'POST' }).catch(console.error);
      } else {
        toast.error(data.error || 'Book not found');
      }
    } catch (err) {
      console.error('Fetch error:', err);
      toast.error('Failed to load book details');
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    if (!session) {
      toast.error('Please login to like books');
      setTimeout(() => router.push('/login'), 1500);
      return;
    }

    if (isLiking || !bookId) return;

    setIsLiking(true);
    
    // Optimistic update
    const previousHasLiked = hasLiked;
    const previousLikesCount = likesCount;
    
    setHasLiked(!hasLiked);
    setLikesCount(hasLiked ? likesCount - 1 : likesCount + 1);

    try {
      console.log('Liking book:', bookId);
      
      const res = await fetch(`/api/books/${bookId}/like`, {
        method: 'POST',
      });

      const data = await res.json();

      console.log('Like response:', data);

      if (res.ok && data.success) {
        setHasLiked(data.liked);
        setLikesCount(data.likesCount);
        
        if (data.liked) {
          toast.success('Added to favorites! ❤️');
        } else {
          toast('Removed from favorites', { icon: '💔' });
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

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-700 font-medium">Loading book details...</p>
        </div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="p-8 max-w-md text-center">
          <div className="text-6xl mb-4">📚</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Book Not Found</h2>
          <p className="text-gray-600 mb-6">The book you&apos;re looking for doesn&apos;t exist or has been removed.</p>
          <Button variant="primary" onClick={() => router.push('/books')}>
            Back to Books
          </Button>
        </Card>
      </div>
    );
  }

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

  // Safe check for owner ID
  const isOwnBook = session?.user?.id && book?.owner?._id && 
                    session.user.id.toString() === book.owner._id.toString();

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-6xl mx-auto">
          {/* Back Button */}
          <Button 
            variant="ghost" 
            onClick={() => router.back()}
            className="mb-6"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </Button>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Left Column - Image & Actions */}
            <div className="lg:col-span-1">
              <Card className="overflow-hidden sticky top-6">
                <div className="relative">
                  <img 
                    src={book.image || 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&h=600&fit=crop'}
                    alt={book.title}
                    className="w-full h-96 object-cover"
                  />
                  {book.isFeatured && (
                    <div className="absolute top-3 left-3">
                      <Badge variant="warning">Featured</Badge>
                    </div>
                  )}
                </div>
                
                <div className="p-6">
                  <div className="flex gap-2 mb-4">
                    <Badge variant={listingTypeColors[book.listingType]}>{book.listingType}</Badge>
                    <Badge variant={conditionColors[book.condition]}>{book.condition}</Badge>
                  </div>
                  
                  {book.listingType === 'Sell' && book.price && (
                    <div className="mb-4 p-4 bg-green-50 rounded-lg">
                      <p className="text-sm text-green-700 mb-1">Price</p>
                      <span className="text-3xl font-bold text-green-600">₹{book.price}</span>
                    </div>
                  )}

                  {book.listingType === 'Donate' && (
                    <div className="mb-4 p-4 bg-purple-50 rounded-lg">
                      <p className="text-purple-700 font-semibold flex items-center gap-2">
                        <span className="text-2xl">🎁</span>
                        Free - Donation
                      </p>
                    </div>
                  )}

                  <div className="flex gap-2 text-sm text-gray-600 mb-6 pb-6 border-b">
                    <span className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" />
                      </svg>
                      {likesCount} {likesCount === 1 ? 'like' : 'likes'}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                      {book.views || 0} {book.views === 1 ? 'view' : 'views'}
                    </span>
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-3">
                    {session && !isOwnBook && (
                      <>
                        <Button 
                          variant={hasLiked ? "outline" : "primary"}
                          className="w-full"
                          onClick={handleLike}
                          disabled={isLiking}
                        >
                          {isLiking ? (
                            <div className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin mr-2"></div>
                          ) : (
                            <svg 
                              className={`w-5 h-5 mr-2 ${hasLiked ? 'fill-current' : ''}`}
                              fill={hasLiked ? 'currentColor' : 'none'}
                              stroke="currentColor" 
                              viewBox="0 0 24 24"
                            >
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                            </svg>
                          )}
                          {hasLiked ? 'Unlike' : 'Like this Book'}
                        </Button>

                        {book.owner?._id && (
                          <Link href={`/messages/${book.owner._id}`} className="block">
                            <Button variant="success" className="w-full">
                              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                              </svg>
                              Message Owner
                            </Button>
                          </Link>
                        )}
                      </>
                    )}

                    {isOwnBook && (
                      <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
                        <p className="text-sm text-blue-800 font-medium">
                          <span className="text-lg mr-2">✨</span>
                          This is your listing
                        </p>
                      </div>
                    )}

                    {!session && (
                      <Link href="/login" className="block">
                        <Button variant="primary" className="w-full">
                          Login to Contact
                        </Button>
                      </Link>
                    )}
                  </div>
                </div>
              </Card>
            </div>

            {/* Right Column - Details */}
            <div className="lg:col-span-2">
              <Card className="p-8 mb-6">
                <h1 className="text-4xl font-bold text-gray-900 mb-2">{book.title}</h1>
                <p className="text-xl text-gray-600 mb-6">by {book.author}</p>

                <div className="flex flex-wrap gap-2 mb-6">
                  <Badge variant="default">{book.category}</Badge>
                  {book.language && <Badge variant="default">{book.language}</Badge>}
                  {book.status !== 'Active' && (
                    <Badge variant="warning">{book.status}</Badge>
                  )}
                </div>

                <div className="mb-6">
                  <h2 className="text-2xl font-bold text-gray-900 mb-3">Description</h2>
                  <p className="text-gray-700 leading-relaxed whitespace-pre-line">{book.description}</p>
                </div>

                {book.listingType === 'Exchange' && book.exchangePreference && (
                  <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-5 mb-6">
                    <h3 className="font-bold text-blue-900 mb-2 flex items-center gap-2">
                      <span className="text-xl">🔄</span>
                      Looking to Exchange For:
                    </h3>
                    <p className="text-blue-800">{book.exchangePreference}</p>
                  </div>
                )}

                {/* Book Details */}
                <div className="bg-gray-50 rounded-lg p-6 mb-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Book Details</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    {book.isbn && (
                      <div>
                        <span className="text-sm text-gray-600 font-medium">ISBN:</span>
                        <p className="font-semibold text-gray-900">{book.isbn}</p>
                      </div>
                    )}
                    {book.publishYear && (
                      <div>
                        <span className="text-sm text-gray-600 font-medium">Published:</span>
                        <p className="font-semibold text-gray-900">{book.publishYear}</p>
                      </div>
                    )}
                    {book.pages && (
                      <div>
                        <span className="text-sm text-gray-600 font-medium">Pages:</span>
                        <p className="font-semibold text-gray-900">{book.pages}</p>
                      </div>
                    )}
                    {book.language && (
                      <div>
                        <span className="text-sm text-gray-600 font-medium">Language:</span>
                        <p className="font-semibold text-gray-900">{book.language}</p>
                      </div>
                    )}
                    {book.location?.city && (
                      <div>
                        <span className="text-sm text-gray-600 font-medium">Location:</span>
                        <p className="font-semibold text-gray-900 flex items-center gap-1">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          </svg>
                          {book.location.city}{book.location.state && `, ${book.location.state}`}
                        </p>
                      </div>
                    )}
                    <div>
                      <span className="text-sm text-gray-600 font-medium">Condition:</span>
                      <p className="font-semibold text-gray-900">{book.condition}</p>
                    </div>
                    <div>
                      <span className="text-sm text-gray-600 font-medium">Status:</span>
                      <Badge variant={book.status === 'Active' ? 'success' : 'default'}>
                        {book.status}
                      </Badge>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Owner Card */}
              {book.owner && (
                <Card className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Listed By</h3>
                  <Link href={`/profile/${book.owner._id}`}>
                    <div className="flex items-center gap-4 hover:bg-gray-50 p-4 rounded-lg transition-colors cursor-pointer">
                      <img 
                        src={book.owner.image || `https://ui-avatars.com/api/?name=${encodeURIComponent(book.owner.name)}&background=random`}
                        alt={book.owner.name}
                        className="w-16 h-16 rounded-full border-2 border-gray-200"
                      />
                      <div>
                        <p className="font-bold text-gray-900 text-lg">{book.owner.name}</p>
                        <p className="text-sm text-gray-600">{book.owner.email}</p>
                        {book.location?.city && (
                          <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            </svg>
                            {book.location.city}
                          </p>
                        )}
                      </div>
                    </div>
                  </Link>
                </Card>
              )}

              {/* Listing Timestamp */}
              <div className="mt-6 text-sm text-gray-500 text-center">
                <p>Listed on {new Date(book.createdAt).toLocaleDateString('en-US', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
