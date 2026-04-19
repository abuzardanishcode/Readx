// scripts/updateBookCoordinates.js
import mongoose from 'mongoose';

// MongoDB URI
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://mohammadabuzar114_db_user:fLx6Yug8YcwhmIm5@cluster0.dh9awsv.mongodb.net/?appName=Cluster0';

// MongoDB connection
async function dbConnect() {
  if (mongoose.connection.readyState >= 1) {
    return;
  }
  
  return mongoose.connect(MONGODB_URI);
}

// Book Schema (simplified version)
const BookSchema = new mongoose.Schema({
  title: String,
  author: String,
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], default: [0, 0] },
    address: String,
    city: String,
    state: String,
  }
}, { timestamps: true });

const Book = mongoose.models.Book || mongoose.model('Book', BookSchema);

// Manual coordinates for Indian cities (longitude, latitude)
const cityCoordinates = {
  // Delhi NCR
  'Delhi': [77.2090, 28.6139],
  'New Delhi': [77.2090, 28.6139],
  'Abul Fazal': [77.2827, 28.5355],
  'delhi': [77.2090, 28.6139], // lowercase
  
  // Bangalore
  'Bangalore': [77.5946, 12.9716],
  'Koramangala': [77.5946, 12.9716],
  'HSR Layout': [77.6412, 12.9082],
  'Electronic City': [77.5937, 12.9279],
  'Malleshwaram': [77.5568, 13.0097],
  'BTM Layout': [77.6211, 12.9140],
  'Jayanagar': [77.5773, 12.9719],
  'Whitefield': [77.6408, 12.9352],
  'Yelahanka': [77.6101, 12.9889],
  
  // Other major cities
  'Mumbai': [72.8777, 19.0760],
  'Kolkata': [88.3639, 22.5726],
  'Chennai': [80.2707, 13.0827],
  'Hyderabad': [78.4867, 17.3850],
  'Pune': [73.8567, 18.5204],
  'Ahmedabad': [72.5714, 23.0225],
  'Jaipur': [75.7873, 26.9124],
  'Lucknow': [80.9462, 26.8467],
  'Chandigarh': [76.7794, 30.7333],
  'Gurgaon': [77.0266, 28.4595],
  'Noida': [77.3910, 28.5355],
  'Ghaziabad': [77.4538, 28.6692],
  'Faridabad': [77.3178, 28.4089],
};

async function updateBookCoordinates() {
  try {
    console.log('🔗 Connecting to database...');
    console.log(`📍 MongoDB URI: ${MONGODB_URI}\n`);
    
    await dbConnect();
    console.log('✅ Connected to database\n');

    // Get all books with invalid coordinates
    const booksToUpdate = await Book.find({
      $or: [
        { 'location.coordinates': [0, 0] },
        { 'location.coordinates': { $exists: false } },
        { 'location.coordinates': { $size: 0 } }
      ]
    });

    console.log(`📚 Found ${booksToUpdate.length} books with invalid coordinates\n`);

    if (booksToUpdate.length === 0) {
      console.log('✨ All books already have valid coordinates!');
      await mongoose.connection.close();
      process.exit(0);
    }

    let updated = 0;
    let notFound = 0;
    const notFoundCities = new Set();

    for (const book of booksToUpdate) {
      const city = book.location?.city;
      
      if (!city) {
        console.log(`⚠️  Book "${book.title}" has no city information`);
        notFound++;
        continue;
      }

      // Try exact match first, then case-insensitive
      let coordinates = cityCoordinates[city] || 
                       cityCoordinates[city.trim()] ||
                       cityCoordinates[city.toLowerCase()];

      if (coordinates) {
        book.location.coordinates = coordinates;
        await book.save();
        console.log(`✅ Updated "${book.title}"`);
        console.log(`   City: ${city} → [${coordinates[0]}, ${coordinates[1]}]\n`);
        updated++;
      } else {
        console.log(`❌ No coordinates found for: "${city}"`);
        notFoundCities.add(city);
        notFound++;
      }
    }

    console.log('\n' + '='.repeat(60));
    console.log('📊 SUMMARY');
    console.log('='.repeat(60));
    console.log(`✅ Successfully updated: ${updated} books`);
    console.log(`❌ Not found: ${notFound} books`);
    console.log(`📍 Total processed: ${booksToUpdate.length} books`);
    
    if (notFoundCities.size > 0) {
      console.log('\n📍 Cities needing coordinates:');
      notFoundCities.forEach(city => {
        console.log(`   - "${city}"`);
      });
      console.log('\n💡 Add these cities to the cityCoordinates object in the script.');
      console.log('   You can find coordinates at: https://www.latlong.net/');
    }
    
    console.log('\n🎉 Done!');

    await mongoose.connection.close();
    console.log('🔌 Database connection closed');
    process.exit(0);
    
  } catch (error) {
    console.error('\n❌ Error occurred:', error.message);
    console.error(error);
    
    if (mongoose.connection.readyState === 1) {
      await mongoose.connection.close();
    }
    
    process.exit(1);
  }
}

// Run the update
updateBookCoordinates();
