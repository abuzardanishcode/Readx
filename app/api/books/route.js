import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import dbConnect from '@/lib/db';
import Book from '@/models/Book';
import User from '@/models/User';

// GET - Fetch all books
export async function GET(req) {
  try {
    await dbConnect();

    const session = await getServerSession(authOptions);
    const { searchParams } = new URL(req.url);
    
    const search = searchParams.get('search');
    const category = searchParams.get('category');
    const listingType = searchParams.get('listingType');
    const condition = searchParams.get('condition');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '12');

    // Build query
    let query = { status: 'Active' };
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } }
      ];
    }
    
    if (category) query.category = category;
    if (listingType) query.listingType = listingType;
    if (condition) query.condition = condition;

    // Get suspended users to filter out
    const suspendedUsers = await User.find({ status: 'suspended' }).select('_id').lean();
    const suspendedUserIds = suspendedUsers.map(u => u._id);

    // Filter out suspended users' books (unless it's their own or admin viewing)
    if (session?.user?.role !== 'admin') {
      if (session?.user?.id) {
        // Logged in user can see their own books even if suspended
        query.$or = [
          { owner: session.user.id },
          { owner: { $nin: suspendedUserIds } }
        ];
      } else {
        // Not logged in - exclude all suspended users
        query.owner = { $nin: suspendedUserIds };
      }
    }
    // Admin can see all books

    const books = await Book.find(query)
      .populate('owner', 'name image email isVerified')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip((page - 1) * limit)
      .lean();

    const total = await Book.countDocuments(query);

    return Response.json({
      success: true,
      books,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (e) {
    console.error('❌ Get books error:', e);
    return Response.json(
      { success: false, error: 'Failed to fetch books' },
      { status: 500 }
    );
  }
}
