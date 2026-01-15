import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import Book from '@/models/Book';
import ForumPost from '@/models/ForumPost';
import mongoose from 'mongoose';

// GET - Fetch user profile
export async function GET(req, { params }) {
  try {
    await dbConnect();
    
    const { id } = await params;
    const session = await getServerSession(authOptions);
    
    console.log('Fetching user profile:', id);

    // Validate MongoDB ObjectId
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return new Response(
        JSON.stringify({ success: false, error: 'Invalid user ID' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Fetch user details
    const user = await User.findById(id).select('-password');

    if (!user) {
      return new Response(
        JSON.stringify({ success: false, error: 'User not found' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Check if user is suspended
    if (user.status === 'suspended') {
      if (session?.user?.role !== 'admin' && session?.user?.id !== id) {
        return new Response(
          JSON.stringify({ success: false, error: 'This profile is not available' }),
          { status: 403, headers: { 'Content-Type': 'application/json' } }
        );
      }
    }

    const isOwnProfile = session?.user?.id === id;

    // Fetch books - ALL books if own profile, only Available if viewing others
    let booksQuery = { owner: id };
    if (!isOwnProfile) {
      booksQuery.status = 'Available'; // Others only see approved books
    }
    // If own profile, show all books (Pending, Available, Rejected, etc.)

    const books = await Book.find(booksQuery)
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    // Calculate book stats
    const totalBooks = await Book.countDocuments({ owner: id });
    const completedExchanges = await Book.countDocuments({ 
      owner: id, 
      status: { $in: ['Exchanged', 'Sold'] } 
    });

    // Get active (approved) books count
    const activeListings = await Book.countDocuments({ 
      owner: id, 
      status: 'Available' 
    });

    // Get pending and rejected counts for own profile
    const pendingListings = await Book.countDocuments({ 
      owner: id, 
      status: 'Pending' 
    });

    const rejectedListings = await Book.countDocuments({ 
      owner: id, 
      status: 'Rejected' 
    });

    // Get total views and likes for user's books
    const bookStatsAgg = await Book.aggregate([
      { $match: { owner: new mongoose.Types.ObjectId(id) } },
      {
        $group: {
          _id: null,
          totalViews: { $sum: '$views' },
          totalLikes: { $sum: { $size: { $ifNull: ['$likes', []] } } }
        }
      }
    ]);

    // Fetch user's forum posts
    const forumPosts = await ForumPost.find({ 
      author: id,
      status: 'Active'
    })
    .sort({ createdAt: -1 })
    .limit(10)
    .lean();

    // Get forum stats
    const totalForumPosts = await ForumPost.countDocuments({ author: id });
    
    // Count total comments by user across all posts
    const userCommentsCount = await ForumPost.aggregate([
      { $unwind: '$comments' },
      { $match: { 'comments.user': new mongoose.Types.ObjectId(id) } },
      { $count: 'total' }
    ]);

    // Get posts with user's comments
    const postsWithUserComments = await ForumPost.find({
      'comments.user': new mongoose.Types.ObjectId(id),
      status: 'Active'
    })
    .populate('author', 'name image')
    .sort({ 'comments.createdAt': -1 })
    .limit(10)
    .lean();

    // Extract user's comments from these posts
    const userComments = [];
    postsWithUserComments.forEach(post => {
      const comments = post.comments.filter(c => c.user.toString() === id);
      comments.forEach(comment => {
        userComments.push({
          _id: comment._id,
          text: comment.text,
          createdAt: comment.createdAt,
          post: {
            _id: post._id,
            title: post.title,
            type: post.type,
            author: post.author
          }
        });
      });
    });

    // Sort comments by date
    userComments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    const stats = {
      booksListed: totalBooks,
      activeListings,
      pendingListings, // ADD THIS
      rejectedListings, // ADD THIS
      exchangesCompleted: completedExchanges,
      totalViews: bookStatsAgg[0]?.totalViews || 0,
      totalLikes: bookStatsAgg[0]?.totalLikes || 0,
      forumPosts: totalForumPosts,
      forumComments: userCommentsCount[0]?.total || 0,
      rating: 4.8,
      responseRate: 95,
      responseTime: '2 hours'
    };

    console.log('✅ User profile fetched:', user.name);

    return new Response(
      JSON.stringify({ 
        success: true, 
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          image: user.image,
          phone: user.phone,
          bio: user.bio,
          location: user.location,
          socialLinks: user.socialLinks,
          role: user.role,
          status: user.status,
          isVerified: user.isVerified,
          createdAt: user.createdAt
        },
        books, // Now includes ALL books if own profile
        forumPosts,
        forumComments: userComments.slice(0, 10),
        stats
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (e) {
    console.error('❌ User profile error:', e);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: 'Failed to fetch user profile',
        details: e.message 
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}


// PUT - Update user profile
export async function PUT(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return new Response(
        JSON.stringify({ success: false, error: 'Unauthorized' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    await dbConnect();
    
    const { id } = await params;
    
    // Validate user can only edit their own profile
    if (session.user.id !== id && session.user.role !== 'admin') {
      return new Response(
        JSON.stringify({ success: false, error: 'You can only edit your own profile' }),
        { status: 403, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const body = await req.json();
    
    // Fields that can be updated
    const allowedUpdates = {
      name: body.name,
      phone: body.phone,
      bio: body.bio,
      image: body.image,
      location: body.location,
      socialLinks: body.socialLinks
    };

    // Remove undefined fields
    Object.keys(allowedUpdates).forEach(key => 
      allowedUpdates[key] === undefined && delete allowedUpdates[key]
    );

    // Update user
    const user = await User.findByIdAndUpdate(
      id,
      { $set: allowedUpdates },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return new Response(
        JSON.stringify({ success: false, error: 'User not found' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    console.log('✅ Profile updated:', user.name);

    return new Response(
      JSON.stringify({ 
        success: true, 
        user,
        message: 'Profile updated successfully'
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (e) {
    console.error('❌ Update profile error:', e);
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: 'Failed to update profile',
        details: e.message 
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
