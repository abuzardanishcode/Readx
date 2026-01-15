import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import dbConnect from '@/lib/db';
import Book from '@/models/Book';

export async function GET(req) {
  try {
    // Check authentication
    const session = await getServerSession(authOptions);
    
    console.log('🔐 Session check:', session ? 'Logged in' : 'Not logged in');
    console.log('👤 User role:', session?.user?.role);
    
    if (!session || session.user.role !== 'admin') {
      return Response.json(
        { success: false, error: 'Unauthorized - Admin access required' },
        { status: 403 }
      );
    }

    await dbConnect();
    console.log('✅ Database connected');

    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || 'Pending';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');

    console.log('🔍 Query params:', { search, status, page, limit });

    // Build query
    let query = {};
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } }
      ];
    }

    if (status !== 'all') {
      query.status = status;
    }

    console.log('📊 MongoDB query:', JSON.stringify(query));

    // Fetch books
    const books = await Book.find(query)
      .populate('owner', 'name email image')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip((page - 1) * limit)
      .lean();

    console.log('📚 Books found:', books.length);

    const total = await Book.countDocuments(query);

    // Get summary stats
    const totalListings = await Book.countDocuments();
    const pendingListings = await Book.countDocuments({ status: 'Pending' });
    const approvedListings = await Book.countDocuments({ status: 'Available' });
    const rejectedListings = await Book.countDocuments({ status: 'Rejected' });

    console.log('📈 Stats:', {
      totalListings,
      pendingListings,
      approvedListings,
      rejectedListings
    });

    return Response.json({
      success: true,
      books,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      },
      summary: {
        totalListings,
        pendingListings,
        approvedListings,
        rejectedListings
      }
    });
  } catch (e) {
    console.error('❌ Admin get listings error:', e);
    return Response.json(
      { 
        success: false, 
        error: 'Failed to fetch listings', 
        details: e.message,
        stack: process.env.NODE_ENV === 'development' ? e.stack : undefined
      },
      { status: 500 }
    );
  }
}
