import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import dbConnect from '@/lib/db';
import ForumPost from '@/models/ForumPost';
import User from '@/models/User';

// GET - Fetch all forum posts
export async function GET(req) {
  try {
    await dbConnect();

    const session = await getServerSession(authOptions);
    const { searchParams } = new URL(req.url);
    const type = searchParams.get('type');
    const search = searchParams.get('search');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');

    // Build query
    let query = { status: 'Active' };
    
    if (type && type !== 'All') {
      query.type = type;
    }

    if (search) {
      query.$text = { $search: search };
    }

    // Get suspended users to filter out
    const suspendedUsers = await User.find({ status: 'suspended' }).select('_id').lean();
    const suspendedUserIds = suspendedUsers.map(u => u._id);

    // Filter out suspended users' posts (unless it's their own or admin viewing)
    if (session?.user?.role !== 'admin') {
      if (session?.user?.id) {
        // Logged in user can see their own posts even if suspended
        query.$or = [
          { author: session.user.id },
          { author: { $nin: suspendedUserIds } }
        ];
      } else {
        // Not logged in - exclude all suspended users
        query.author = { $nin: suspendedUserIds };
      }
    }

    // Fetch posts with pagination
    const posts = await ForumPost.find(query)
      .populate('author', 'name image status')
      .populate('comments.user', 'name image status')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip((page - 1) * limit)
      .lean();

    // Filter out comments from suspended users (unless viewing own or admin)
    const filteredPosts = posts.map(post => {
      if (session?.user?.role === 'admin') {
        return post; // Admin sees all comments
      }

      post.comments = post.comments.filter(comment => {
        // Show if it's user's own comment or if commenter is not suspended
        return comment.user._id.toString() === session?.user?.id || 
               !suspendedUserIds.some(id => id.toString() === comment.user._id.toString());
      });

      return post;
    });

    const total = await ForumPost.countDocuments(query);

    // Get stats (excluding suspended users)
    const statsQuery = { status: 'Active' };
    if (session?.user?.role !== 'admin') {
      statsQuery.author = { $nin: suspendedUserIds };
    }

    const stats = await ForumPost.aggregate([
      { $match: statsQuery },
      {
        $group: {
          _id: null,
          totalPosts: { $sum: 1 },
          totalComments: { $sum: { $size: '$comments' } },
          totalViews: { $sum: '$views' }
        }
      }
    ]);

    // Get unique authors count
    const uniqueAuthors = await ForumPost.distinct('author', statsQuery);

    console.log('✅ Forum posts fetched:', filteredPosts.length);

    return Response.json({
      success: true,
      posts: filteredPosts,
      stats: {
        totalPosts: stats[0]?.totalPosts || 0,
        totalMembers: uniqueAuthors.length || 0,
        totalComments: stats[0]?.totalComments || 0,
        totalViews: stats[0]?.totalViews || 0
      },
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (e) {
    console.error('❌ Get forum posts error:', e);
    return Response.json(
      { success: false, error: 'Failed to fetch forum posts', details: e.message },
      { status: 500 }
    );
  }
}

// POST - Create new forum post
export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return Response.json(
        { success: false, error: 'You must be logged in to create a post' },
        { status: 401 }
      );
    }

    // Check if user is suspended
    if (session.user.status === 'suspended' && session.user.role !== 'admin') {
      return Response.json(
        { success: false, error: 'Your account is suspended. You cannot create posts.' },
        { status: 403 }
      );
    }

    await dbConnect();

    const body = await req.json();
    const { type, title, description, bookNeeded, tags } = body;

    // Validation
    if (!type || !title || !description) {
      return Response.json(
        { success: false, error: 'Type, title, and description are required' },
        { status: 400 }
      );
    }

    // Create post
    const post = await ForumPost.create({
      type,
      title,
      description,
      bookNeeded: bookNeeded || null,
      author: session.user.id,
      tags: tags || [],
      status: 'Active'
    });

    // Populate author
    await post.populate('author', 'name image');

    console.log('✅ Forum post created:', post._id);

    return Response.json(
      { success: true, post, message: 'Post created successfully' },
      { status: 201 }
    );
  } catch (e) {
    console.error('❌ Create forum post error:', e);
    return Response.json(
      { success: false, error: 'Failed to create post', details: e.message },
      { status: 500 }
    );
  }
}
