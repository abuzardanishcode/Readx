import dbConnect from '@/lib/db';
import Book from '@/models/Book';
import mongoose from 'mongoose';

export async function POST(req, { params }) {
  try {
    await dbConnect();
    
    // Await params in Next.js 13+ App Router
    const { id } = await params;

    console.log('Incrementing view for book ID:', id);

    // Validate MongoDB ObjectId
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return new Response(
        JSON.stringify({ error: 'Invalid book ID' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const book = await Book.findByIdAndUpdate(
      id,
      { $inc: { views: 1 } },
      { new: true }
    );

    if (!book) {
      return new Response(
        JSON.stringify({ error: 'Book not found' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    console.log('✅ View count updated:', book.views);

    return new Response(
      JSON.stringify({
        success: true,
        views: book.views
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (e) {
    console.error('❌ View count error:', e);
    return new Response(
      JSON.stringify({ error: 'Failed to update views', details: e.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
