import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import dbConnect from '@/lib/db';
import Book from '@/models/Book';
import mongoose from 'mongoose';

// GET - Get single listing
export async function GET(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'admin') {
      return Response.json(
        { success: false, error: 'Unauthorized' },
        { status: 403 }
      );
    }

    await dbConnect();
    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json(
        { success: false, error: 'Invalid book ID' },
        { status: 400 }
      );
    }

    const book = await Book.findById(id)
      .populate('owner', 'name email image')
      .lean();

    if (!book) {
      return Response.json(
        { success: false, error: 'Book not found' },
        { status: 404 }
      );
    }

    return Response.json({ success: true, book });
  } catch (e) {
    console.error('❌ Get listing error:', e);
    return Response.json(
      { success: false, error: 'Failed to fetch listing' },
      { status: 500 }
    );
  }
}

// DELETE - Delete listing
export async function DELETE(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || session.user.role !== 'admin') {
      return Response.json(
        { success: false, error: 'Unauthorized' },
        { status: 403 }
      );
    }

    await dbConnect();
    const { id } = await params;

    const book = await Book.findByIdAndDelete(id);

    if (!book) {
      return Response.json(
        { success: false, error: 'Book not found' },
        { status: 404 }
      );
    }

    console.log('✅ Book deleted by admin:', book.title);

    return Response.json({
      success: true,
      message: 'Listing deleted successfully'
    });
  } catch (e) {
    console.error('❌ Delete listing error:', e);
    return Response.json(
      { success: false, error: 'Failed to delete listing' },
      { status: 500 }
    );
  }
}
