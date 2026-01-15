import dbConnect from '@/lib/db';
import Book from '@/models/Book';
import User from '@/models/User';

export async function GET(req) {
  try {
    await dbConnect();

    const now = new Date();
    const last7Days = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const last30Days = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [
      totalBooks,
      activeListings,
      totalUsers,
      newUsersThisWeek,
      totalViews,
      totalLikes,
      booksListedToday,
      booksListedThisWeek,
      booksListedThisMonth,
    ] = await Promise.all([
      Book.countDocuments(),
      Book.countDocuments({ status: 'Active' }),
      User.countDocuments(),
      User.countDocuments({ createdAt: { $gte: last7Days } }),
      Book.aggregate([
        { $group: { _id: null, total: { $sum: '$views' } } }
      ]),
      Book.aggregate([
        { $project: { likeCount: { $size: { $ifNull: ['$likes', []] } } } },
        { $group: { _id: null, total: { $sum: '$likeCount' } } }
      ]),
      Book.countDocuments({ 
        createdAt: { 
          $gte: new Date(now.setHours(0, 0, 0, 0)) 
        } 
      }),
      Book.countDocuments({ createdAt: { $gte: last7Days } }),
      Book.countDocuments({ createdAt: { $gte: last30Days } }),
    ]);

    return new Response(
      JSON.stringify({
        success: true,
        summary: {
          totalBooks,
          activeListings,
          totalUsers,
          newUsersThisWeek,
          totalViews: totalViews[0]?.total || 0,
          totalLikes: totalLikes[0]?.total || 0,
          booksListedToday,
          booksListedThisWeek,
          booksListedThisMonth,
        }
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (e) {
    console.error('Summary stats error:', e);
    return new Response(
      JSON.stringify({ error: 'Failed to fetch summary', details: e.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
