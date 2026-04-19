import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import dbConnect from '@/lib/db';
import Book from '@/models/Book';
import User from '@/models/User';
import mongoose from 'mongoose';
import { z } from 'zod';

// ===== VALIDATION SCHEMA - ADD THIS AT THE TOP =====
const updateBookSchema = z.object({
  title: z.string().min(1, 'Title is required').optional(),
  author: z.string().min(1, 'Author is required').optional(),
  description: z.string().min(10, 'Description must be at least 10 characters').optional(),
  condition: z.enum(['New', 'Like New', 'Good', 'Fair', 'Poor']).optional(),
  category: z.string().min(1, 'Category is required').optional(),
  listingType: z.enum(['Exchange', 'Sell', 'Donate']).optional(),
  price: z.number().optional(),
  exchangePreference: z.string().optional(),
  isbn: z.string().optional(),
  publishYear: z.string().optional(),
  language: z.string().optional(),
  pages: z.number().optional(),
  image: z.string().url('Valid image URL required').optional(),
  location: z.object({
    address: z.string().optional(),
    city: z.string().min(1, 'City is required').optional(),
    state: z.string().optional(),
    coordinates: z.array(z.number()).optional(),
  }).optional(),
});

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

// PUT - Update a book
export async function PUT(req, { params }) {
  try {
    await dbConnect();
    
    const { id } = await params;
    const session = await getServerSession(authOptions);

    // Check authentication
    if (!session || !session.user) {
      return Response.json(
        { success: false, error: 'Unauthorized - Please login' },
        { status: 401 }
      );
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json(
        { success: false, error: 'Invalid book ID' },
        { status: 400 }
      );
    }

    const book = await Book.findById(id);

    if (!book) {
      return Response.json(
        { success: false, error: 'Book not found' },
        { status: 404 }
      );
    }

    // Check ownership
    if (book.owner.toString() !== session.user.id && session.user.role !== 'admin') {
      return Response.json(
        { success: false, error: 'You do not have permission to update this book' },
        { status: 403 }
      );
    }

    const body = await req.json();
    console.log('📝 Updating book:', id, body);

    // Validate input using the schema defined above
    const parsed = updateBookSchema.safeParse(body);
    
    if (!parsed.success) {
      console.error('❌ Validation errors:', parsed.error.errors);
      return Response.json(
        { 
          success: false,
          error: 'Invalid input', 
          details: parsed.error.errors 
        },
        { status: 400 }
      );
    }

    // Prepare update data
    const updateData = { ...parsed.data };

    // Handle location separately if provided
    if (updateData.location) {
      updateData.location = {
        type: 'Point',
        coordinates: updateData.location.coordinates || book.location?.coordinates || [0, 0],
        address: updateData.location.address || '',
        city: updateData.location.city || book.location?.city || '',
        state: updateData.location.state || '',
      };
    }

    // Remove undefined values
    Object.keys(updateData).forEach(key => {
      if (updateData[key] === undefined) {
        delete updateData[key];
      }
    });

    // Add updatedAt timestamp
    updateData.updatedAt = Date.now();

    // If book was rejected and now being edited, set back to Pending
    if (book.status === 'Rejected') {
      updateData.status = 'Pending';
    }

    // Update the book
    const updatedBook = await Book.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).populate('owner', 'name image email isVerified status');

    console.log('✅ Book updated successfully:', updatedBook._id);

    return Response.json(
      { success: true, book: updatedBook },
      { status: 200 }
    );
  } catch (e) {
    console.error('❌ Update book error:', e);
    return Response.json(
      { success: false, error: 'Failed to update book', details: e.message },
      { status: 500 }
    );
  }
}

// DELETE - Delete a book
export async function DELETE(req, { params }) {
  try {
    await dbConnect();
    
    const { id } = await params;
    const session = await getServerSession(authOptions);

    // Check authentication
    if (!session || !session.user) {
      return Response.json(
        { success: false, error: 'Unauthorized - Please login' },
        { status: 401 }
      );
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return Response.json(
        { success: false, error: 'Invalid book ID' },
        { status: 400 }
      );
    }

    const book = await Book.findById(id);

    if (!book) {
      return Response.json(
        { success: false, error: 'Book not found' },
        { status: 404 }
      );
    }

    // Check ownership (only owner or admin can delete)
    if (book.owner.toString() !== session.user.id && session.user.role !== 'admin') {
      return Response.json(
        { success: false, error: 'You do not have permission to delete this book' },
        { status: 403 }
      );
    }

    await Book.findByIdAndDelete(id);

    console.log('✅ Book deleted successfully:', id);

    return Response.json(
      { success: true, message: 'Book deleted successfully' },
      { status: 200 }
    );
  } catch (e) {
    console.error('❌ Delete book error:', e);
    return Response.json(
      { success: false, error: 'Failed to delete book', details: e.message },
      { status: 500 }
    );
  }
}
