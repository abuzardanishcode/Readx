import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import dbConnect from '@/lib/db';
import Book from '@/models/Book';
import { z } from 'zod';

const createBookSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  author: z.string().min(1, 'Author is required'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  condition: z.enum(['New', 'Like New', 'Good', 'Fair', 'Poor']),
  category: z.string().min(1, 'Category is required'),
  listingType: z.enum(['Exchange', 'Sell', 'Donate']),
  price: z.number().optional(),
  exchangePreference: z.string().optional(),
  isbn: z.string().optional(),
  publishYear: z.string().optional(),
  language: z.string().optional(),
  pages: z.number().optional(),
  image: z.string().url('Valid image URL required'),
  location: z.object({
    address: z.string().optional(),
    city: z.string().min(1, 'City is required'),
    state: z.string().optional(),
    coordinates: z.array(z.number()).optional(),
  }),
});

export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return new Response(
        JSON.stringify({ error: 'You must be logged in to list a book' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Check if user is suspended
    if (session.user.status === 'suspended' && session.user.role !== 'admin') {
      return new Response(
        JSON.stringify({ error: 'Your account is suspended. You cannot create listings.' }),
        { status: 403, headers: { 'Content-Type': 'application/json' } }
      );
    }

    await dbConnect();

    const body = await req.json();
    console.log('📚 Creating book listing:', body);

    const parsed = createBookSchema.safeParse(body);
    
    if (!parsed.success) {
      console.error('Validation errors:', parsed.error.errors);
      return new Response(
        JSON.stringify({ 
          error: 'Invalid input', 
          details: parsed.error.errors 
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const bookData = {
      ...parsed.data,
      owner: session.user.id,
      status: 'Pending', // Changed from 'Active' to 'Pending'
      likes: [],
      views: 0,
      location: {
        type: 'Point',
        coordinates: parsed.data.location.coordinates || [0, 0],
        address: parsed.data.location.address || '',
        city: parsed.data.location.city,
        state: parsed.data.location.state || '',
      }
    };

    const book = await Book.create(bookData);

    console.log('✅ Book created (pending approval):', book._id);

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Book submitted for review! It will be visible once approved by admin.',
        book: {
          id: book._id,
          title: book.title,
          status: book.status,
          slug: `/books/${book._id}`
        }
      }),
      { status: 201, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (e) {
    console.error('❌ Create book error:', e);
    return new Response(
      JSON.stringify({ 
        error: 'Failed to create listing', 
        details: e.message 
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
