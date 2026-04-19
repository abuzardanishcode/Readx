// app/api/books/route.js
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import dbConnect from '@/lib/db';
import Book from '@/models/Book';
import User from '@/models/User';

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
    
    // Location parameters
    const latitude = parseFloat(searchParams.get('latitude'));
    const longitude = parseFloat(searchParams.get('longitude'));
    const sortByDistance = searchParams.get('sortByDistance') === 'true';

    console.log('📍 Request params:', { 
      latitude, 
      longitude, 
      sortByDistance,
      hasLatitude: !isNaN(latitude),
      hasLongitude: !isNaN(longitude)
    });

    // Get suspended users
    const suspendedUsers = await User.find({ status: 'suspended' }).select('_id').lean();
    const suspendedUserIds = suspendedUsers.map(u => u._id);

    let books;
    let sortedByLocation = false;

    // USE GEOSPATIAL QUERY if location available
    if (sortByDistance && !isNaN(latitude) && !isNaN(longitude)) {
      try {
        console.log(`🌍 Starting geospatial query for location: [${longitude}, ${latitude}]`);
        
        // Build $geoNear query object
        const geoNearQuery = {
          status: 'Active',
          'location.coordinates.0': { $ne: 0, $exists: true },
          'location.coordinates.1': { $ne: 0, $exists: true }
        };

        // Add filters to geoNear query
        if (search) {
          geoNearQuery.$or = [
            { title: { $regex: search, $options: 'i' } },
            { author: { $regex: search, $options: 'i' } }
          ];
        }
        if (category) geoNearQuery.category = category;
        if (listingType) geoNearQuery.listingType = listingType;
        if (condition) geoNearQuery.condition = condition;

        // Handle suspended users
        if (suspendedUserIds.length > 0 && session?.user?.role !== 'admin') {
          if (session?.user?.id) {
            geoNearQuery.$or = geoNearQuery.$or || [];
            if (search) {
              // If search exists, combine with $and
              const searchOr = geoNearQuery.$or;
              delete geoNearQuery.$or;
              geoNearQuery.$and = [
                { $or: searchOr },
                {
                  $or: [
                    { owner: session.user.id },
                    { owner: { $nin: suspendedUserIds } }
                  ]
                }
              ];
            } else {
              geoNearQuery.$or = [
                { owner: session.user.id },
                { owner: { $nin: suspendedUserIds } }
              ];
            }
          } else {
            geoNearQuery.owner = { $nin: suspendedUserIds };
          }
        }

        console.log('🔍 GeoNear query:', JSON.stringify(geoNearQuery, null, 2));

        // Run aggregation
        const pipeline = [
          {
            $geoNear: {
              near: {
                type: 'Point',
                coordinates: [longitude, latitude]
              },
              distanceField: 'distance',
              maxDistance: 500000, // 500km
              spherical: true,
              query: geoNearQuery
            }
          },
          {
            $lookup: {
              from: 'users',
              localField: 'owner',
              foreignField: '_id',
              as: 'ownerData'
            }
          },
          {
            $unwind: {
              path: '$ownerData',
              preserveNullAndEmptyArrays: true
            }
          },
          {
            $addFields: {
              owner: {
                _id: '$ownerData._id',
                name: '$ownerData.name',
                email: '$ownerData.email',
                image: '$ownerData.image',
                isVerified: '$ownerData.isVerified'
              }
            }
          },
          {
            $project: {
              ownerData: 0
            }
          },
          {
            $skip: (page - 1) * limit
          },
          {
            $limit: limit
          }
        ];

        books = await Book.aggregate(pipeline);
        
        console.log(`✅ Geospatial query returned ${books.length} books`);
        
        if (books.length > 0) {
          sortedByLocation = true;
          console.log('\n📍 Top 5 nearest books:');
          books.slice(0, 5).forEach((book, i) => {
            const distanceKm = (book.distance / 1000).toFixed(2);
            console.log(`   ${i + 1}. "${book.title}" by ${book.author}`);
            console.log(`      📍 ${book.location?.city || 'Unknown'} - ${distanceKm} km away`);
          });
        }

        // Add books without coordinates if we have space
        if (books.length < limit) {
          const remainingLimit = limit - books.length;
          
          const baseQuery = { 
            status: 'Active',
            $or: [
              { 'location.coordinates': { $exists: false } },
              { 'location.coordinates': { $size: 0 } },
              { 'location.coordinates.0': 0 },
              { 'location.coordinates.1': 0 }
            ]
          };

          if (search) {
            baseQuery.$and = [
              {
                $or: [
                  { title: { $regex: search, $options: 'i' } },
                  { author: { $regex: search, $options: 'i' } }
                ]
              }
            ];
          }
          if (category) baseQuery.category = category;
          if (listingType) baseQuery.listingType = listingType;
          if (condition) baseQuery.condition = condition;
          
          if (suspendedUserIds.length > 0 && session?.user?.role !== 'admin') {
            if (session?.user?.id) {
              baseQuery.$and = baseQuery.$and || [];
              baseQuery.$and.push({
                $or: [
                  { owner: session.user.id },
                  { owner: { $nin: suspendedUserIds } }
                ]
              });
            } else {
              baseQuery.owner = { $nin: suspendedUserIds };
            }
          }

          const booksWithoutLocation = await Book.find(baseQuery)
            .populate('owner', 'name image email isVerified')
            .sort({ createdAt: -1 })
            .limit(remainingLimit)
            .lean();

          books = [...books, ...booksWithoutLocation];
          console.log(`➕ Added ${booksWithoutLocation.length} books without coordinates`);
        }

      } catch (geoError) {
        console.error('❌ Geospatial query error:', geoError);
        console.error('Stack:', geoError.stack);
        sortedByLocation = false;
      }
    }

    // FALLBACK: Regular query without geospatial sorting
    if (!sortedByLocation) {
      console.log('📋 Using regular query (newest first)');
      
      const baseQuery = { status: 'Active' };
      
      if (search) {
        baseQuery.$or = [
          { title: { $regex: search, $options: 'i' } },
          { author: { $regex: search, $options: 'i' } }
        ];
      }
      if (category) baseQuery.category = category;
      if (listingType) baseQuery.listingType = listingType;
      if (condition) baseQuery.condition = condition;

      if (suspendedUserIds.length > 0 && session?.user?.role !== 'admin') {
        if (session?.user?.id) {
          baseQuery.$and = [
            {
              $or: [
                { owner: session.user.id },
                { owner: { $nin: suspendedUserIds } }
              ]
            }
          ];
        } else {
          baseQuery.owner = { $nin: suspendedUserIds };
        }
      }

      books = await Book.find(baseQuery)
        .populate('owner', 'name image email isVerified')
        .sort({ createdAt: -1 })
        .limit(limit)
        .skip((page - 1) * limit)
        .lean();
        
      console.log(`📚 Found ${books.length} books (regular sort)`);
    }

    // Get total count
    const countQuery = { status: 'Active' };
    if (search) {
      countQuery.$or = [
        { title: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } }
      ];
    }
    if (category) countQuery.category = category;
    if (listingType) countQuery.listingType = listingType;
    if (condition) countQuery.condition = condition;
    
    if (suspendedUserIds.length > 0 && session?.user?.role !== 'admin') {
      if (session?.user?.id) {
        countQuery.$and = [
          {
            $or: [
              { owner: session.user.id },
              { owner: { $nin: suspendedUserIds } }
            ]
          }
        ];
      } else {
        countQuery.owner = { $nin: suspendedUserIds };
      }
    }

    const total = await Book.countDocuments(countQuery);

    console.log(`\n📊 Response: ${books.length} books, sortedByLocation: ${sortedByLocation}\n`);

    return Response.json({
      success: true,
      books,
      sortedByLocation,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (e) {
    console.error('❌ Get books error:', e);
    console.error('Stack:', e.stack);
    return Response.json(
      { success: false, error: 'Failed to fetch books' },
      { status: 500 }
    );
  }
}
