import dbConnect from '@/lib/db';
import Book from '@/models/Book';
import User from '@/models/User';

export async function GET(req) {
  try {
    await dbConnect();

    console.log('📊 Fetching stats...'); // Debug log

    // Parallel queries for better performance
    const [
      totalBooks,
      activeUsers,
      totalExchanges,
      categories,
      listingTypes,
      conditions
    ] = await Promise.all([
      // Total active books
      Book.countDocuments({ status: 'Active' }),
      
      // Active users (users who have books or are verified)
      User.countDocuments({ isVerified: true }),
      
      // Completed exchanges
      Book.countDocuments({ status: { $in: ['Exchanged', 'Sold', 'Donated'] } }),
      
      // Unique categories
      Book.distinct('category', { status: 'Active' }),
      
      // Listing type breakdown
      Book.aggregate([
        { $match: { status: 'Active' } },
        { $group: { _id: '$listingType', count: { $sum: 1 } } }
      ]),
      
      // Condition breakdown
      Book.aggregate([
        { $match: { status: 'Active' } },
        { $group: { _id: '$condition', count: { $sum: 1 } } }
      ])
    ]);

    console.log('Stats fetched:', { totalBooks, activeUsers, totalExchanges, categoriesCount: categories.length }); // Debug log

    // Format listing types
    const listingTypeStats = {
      exchange: 0,
      sell: 0,
      donate: 0
    };
    listingTypes.forEach(item => {
      if (item._id) {
        listingTypeStats[item._id.toLowerCase()] = item.count;
      }
    });

    // Format conditions
    const conditionStats = {};
    conditions.forEach(item => {
      if (item._id) {
        conditionStats[item._id] = item.count;
      }
    });

    // Get top categories with counts
    const categoryCounts = await Book.aggregate([
      { $match: { status: 'Active' } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 }
    ]);

    const response = {
      success: true,
      stats: {
        totalBooks,
        activeUsers,
        totalExchanges,
        totalCategories: categories.length,
        listingTypes: listingTypeStats,
        conditions: conditionStats,
        topCategories: categoryCounts.map(c => ({
          name: c._id,
          count: c.count
        }))
      }
    };

    console.log('Sending response:', response); // Debug log

    return new Response(
      JSON.stringify(response),
      { 
        status: 200, 
        headers: { 
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache' 
        } 
      }
    );
  } catch (e) {
    console.error('❌ Stats fetch error:', e);
    return new Response(
      JSON.stringify({ 
        success: false,
        error: 'Failed to fetch stats', 
        details: e.message 
      }),
      { 
        status: 500, 
        headers: { 'Content-Type': 'application/json' } 
      }
    );
  }
}
