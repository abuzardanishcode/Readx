import dbConnect from '@/lib/db';
import Book from '@/models/Book';

export async function GET(req) {
  try {
    await dbConnect();

    // Fetch all unique values for filters
    const [categories, listingTypes, conditions] = await Promise.all([
      // Get all unique categories with counts
      Book.aggregate([
        { $match: { status: 'Active' } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { _id: 1 } }
      ]),
      
      // Get all unique listing types with counts
      Book.aggregate([
        { $match: { status: 'Active' } },
        { $group: { _id: '$listingType', count: { $sum: 1 } } },
        { $sort: { _id: 1 } }
      ]),
      
      // Get all unique conditions with counts
      Book.aggregate([
        { $match: { status: 'Active' } },
        { $group: { _id: '$condition', count: { $sum: 1 } } },
        { $sort: { _id: 1 } }
      ])
    ]);

    return new Response(
      JSON.stringify({
        success: true,
        filters: {
          categories: categories.map(c => ({
            value: c._id,
            label: c._id,
            count: c.count
          })),
          listingTypes: listingTypes.map(lt => ({
            value: lt._id,
            label: lt._id,
            count: lt.count
          })),
          conditions: conditions.map(cond => ({
            value: cond._id,
            label: cond._id,
            count: cond.count
          }))
        }
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (e) {
    console.error('Filters fetch error:', e);
    return new Response(
      JSON.stringify({ 
        error: 'Failed to fetch filters', 
        details: e.message 
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
