import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://mohammadabuzar114_db_user:fLx6Yug8YcwhmIm5@cluster0.dh9awsv.mongodb.net/?appName=Cluster0';

async function createGeoIndex() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to database');

    const db = mongoose.connection.db;
    const booksCollection = db.collection('books');

    // Check existing indexes
    const indexes = await booksCollection.indexes();
    console.log('\n📋 Existing indexes:');
    indexes.forEach(index => {
      console.log(`   - ${JSON.stringify(index.key)}`);
    });

    // Check if location 2dsphere index exists
    const hasGeoIndex = indexes.some(idx => idx.key.location === '2dsphere');

    if (!hasGeoIndex) {
      console.log('\n🔧 Creating 2dsphere index on location field...');
      await booksCollection.createIndex({ location: '2dsphere' });
      console.log('✅ 2dsphere index created!');
    } else {
      console.log('\n✅ 2dsphere index already exists!');
    }

    // Test query
    const count = await booksCollection.countDocuments({
      'location.coordinates.0': { $ne: 0 },
      'location.coordinates.1': { $ne: 0 }
    });
    
    console.log(`\n📚 Books with valid coordinates: ${count}`);

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

createGeoIndex();
