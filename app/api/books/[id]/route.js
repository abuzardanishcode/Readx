import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import dbConnect from '@/lib/db';
import Book from '@/models/Book';
import User from '@/models/User';
import mongoose from 'mongoose';

// GET - Fetch single book
export async function GET(req, { params }) {
  try {
    await dbConnect();
    
    const { id } = await params;
    const session = await getServerSession(authOptions);

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json(
        { success: false, error: 'Invalid book ID' },
        { status: 400 }
      );
    }

    const book = await Book.findById(id).populate('owner', 'name image email isVerified status').lean();

    if (!book) {
      return Response.json(
        { success: false, error: 'Book not found' },
        { status: 404 }
      );
    }

    // Check if owner is suspended
    if (book.owner.status === 'suspended') {
      // Only allow owner and admin to view
      if (session?.user?.role !== 'admin' && session?.user?.id !== book.owner._id.toString()) {
        return Response.json(
          { success: false, error: 'This listing is no longer available' },
          { status: 403 }
        );
      }
    }

    // Increment views (but not for owner or suspended users viewing own book)
    if (!session || session.user.id !== book.owner._id.toString()) {
      await Book.findByIdAndUpdate(id, { $inc: { views: 1 } });
    }

    return Response.json({ success: true, book });
  } catch (e) {
    console.error('❌ Get book error:', e);
    return Response.json(
      { success: false, error: 'Failed to fetch book' },
      { status: 500 }
    );
  }
}