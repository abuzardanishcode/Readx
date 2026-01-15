import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import Book from '@/models/Book';
import ForumPost from '@/models/ForumPost';

// Check if user is admin
async function checkAdmin() {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== 'admin') {
    return { authorized: false, session: null };
  }
  return { authorized: true, session };
}

// GET - Fetch all users with stats
export async function GET(req) {
  try {
    const { authorized } = await checkAdmin();
    if (!authorized) {
      return Response.json(
        { success: false, error: 'Unauthorized - Admin access required' },
        { status: 403 }
      );
    }

    await dbConnect();

    const { searchParams } = new URL(req.url);
    const search = searchParams.get('search') || '';
    const status = searchParams.get('status') || 'all';
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '50');

    // Build query
    let query = {};
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    if (status !== 'all') {
      query.status = status;
    }

    // Fetch users
    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip((page - 1) * limit)
      .lean();

    // Get stats for each user
    const usersWithStats = await Promise.all(
      users.map(async (user) => {
        // Books stats
        const booksListed = await Book.countDocuments({ owner: user._id });
        const exchangesCompleted = await Book.countDocuments({
          owner: user._id,
          status: { $in: ['Exchanged', 'Sold'] }
        });

        // Forum stats
        const forumPosts = await ForumPost.countDocuments({ author: user._id });
        const forumCommentsAgg = await ForumPost.aggregate([
          { $unwind: '$comments' },
          { $match: { 'comments.user': user._id } },
          { $count: 'total' }
        ]);
        const forumComments = forumCommentsAgg[0]?.total || 0;

        // Calculate last active (most recent book or forum activity)
        const lastBook = await Book.findOne({ owner: user._id })
          .sort({ updatedAt: -1 })
          .select('updatedAt')
          .lean();
        
        const lastPost = await ForumPost.findOne({ author: user._id })
          .sort({ updatedAt: -1 })
          .select('updatedAt')
          .lean();

        let lastActive = user.updatedAt;
        if (lastBook && lastBook.updatedAt > lastActive) {
          lastActive = lastBook.updatedAt;
        }
        if (lastPost && lastPost.updatedAt > lastActive) {
          lastActive = lastPost.updatedAt;
        }

        return {
          ...user,
          stats: {
            booksListed,
            exchangesCompleted,
            forumPosts,
            forumComments
          },
          lastActive
        };
      })
    );

    // Get total count
    const total = await User.countDocuments(query);

    // Get summary stats
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ status: 'active' });
    const suspendedUsers = await User.countDocuments({ status: 'suspended' });
    const verifiedUsers = await User.countDocuments({ isVerified: true });

    console.log('✅ Fetched users for admin:', usersWithStats.length);

    return Response.json({
      success: true,
      users: usersWithStats,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      },
      summary: {
        totalUsers,
        activeUsers,
        suspendedUsers,
        verifiedUsers
      }
    });
  } catch (e) {
    console.error('❌ Admin get users error:', e);
    return Response.json(
      { success: false, error: 'Failed to fetch users', details: e.message },
      { status: 500 }
    );
  }
}
