import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import dbConnect from '@/lib/db';
import Book from '@/models/Book';
import mongoose from 'mongoose';

export async function POST(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return new Response(
        JSON.stringify({ error: 'You must be logged in to like books' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    await dbConnect();
    
    // Await params in Next.js 13+ App Router
    const { id } = await params;
    const userId = session.user.id;

    console.log('Like request - Book ID:', id, 'User ID:', userId);

    // Validate MongoDB ObjectId
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      console.error('Invalid book ID:', id);
      return new Response(
        JSON.stringify({ error: 'Invalid book ID' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const book = await Book.findById(id);
    
    if (!book) {
      console.error('Book not found:', id);
      return new Response(
        JSON.stringify({ error: 'Book not found' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Check if user already liked (convert to string for comparison)
    const userIdString = userId.toString();
    const hasLiked = book.likes.some(likeId => likeId.toString() === userIdString);
    
    let updatedBook;
    if (hasLiked) {
      // Unlike - remove user from likes array
      updatedBook = await Book.findByIdAndUpdate(
        id,
        { $pull: { likes: userId } },
        { new: true }
      );
    } else {
      // Like - add user to likes array
      updatedBook = await Book.findByIdAndUpdate(
        id,
        { $addToSet: { likes: userId } },
        { new: true }
      );
    }

    console.log('✅ Like toggled:', { 
      userId, 
      bookId: id, 
      wasLiked: hasLiked, 
      nowLiked: !hasLiked,
      newLikesCount: updatedBook.likes.length 
    });

    return new Response(
      JSON.stringify({
        success: true,
        liked: !hasLiked,
        likesCount: updatedBook.likes.length
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (e) {
    console.error('❌ Like error:', e);
    return new Response(
      JSON.stringify({ error: 'Failed to update like', details: e.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}