// Run with: node scripts/seed-books.js OR npm run seed:books
import mongoose from 'mongoose';

// Update this with your MongoDB URI
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://mohammadabuzar114_db_user:fLx6Yug8YcwhmIm5@cluster0.dh9awsv.mongodb.net/?appName=Cluster0';

// Define User Schema (simple version for seeding)
const UserSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  image: String,
  role: String,
  isVerified: Boolean,
  provider: String,
}, { timestamps: true });

// Define Book Schema
const BookSchema = new mongoose.Schema({
  title: { type: String, required: true },
  author: { type: String, required: true },
  description: { type: String, required: true },
  condition: { type: String, required: true },
  category: { type: String, required: true },
  listingType: { type: String, required: true },
  price: Number,
  exchangePreference: String,
  image: { type: String, required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  location: {
    type: { type: String, default: 'Point' },
    coordinates: [Number],
    address: String,
    city: String,
    state: String,
  },
  likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  views: { type: Number, default: 0 },
  status: { type: String, default: 'Active' },
}, { timestamps: true });

const DUMMY_BOOKS = [
  {
    title: 'The Alchemist',
    author: 'Paulo Coelho',
    description: 'A young Andalusian shepherd named Santiago travels from his homeland in Spain to Egypt in search of a treasure buried near the Pyramids.',
    condition: 'Like New',
    category: 'Fiction',
    listingType: 'Exchange',
    exchangePreference: 'Philosophy or Self-Help books',
    image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&h=300&fit=crop',
    location: {
      type: 'Point',
      coordinates: [77.5946, 12.9716],
      address: 'Koramangala, Bangalore',
      city: 'Bangalore',
      state: 'Karnataka'
    },
    views: 156,
    status: 'Active'
  },
  {
    title: 'Atomic Habits',
    author: 'James Clear',
    description: 'An Easy & Proven Way to Build Good Habits & Break Bad Ones. No matter your goals, Atomic Habits offers a proven framework.',
    condition: 'Good',
    category: 'Self-Help',
    listingType: 'Sell',
    price: 299,
    image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=400&h=300&fit=crop',
    location: {
      type: 'Point',
      coordinates: [77.6033, 12.9698],
      address: 'Indiranagar, Bangalore',
      city: 'Bangalore',
      state: 'Karnataka'
    },
    views: 289,
    status: 'Active'
  },
  {
    title: 'Clean Code',
    author: 'Robert C. Martin',
    description: 'A Handbook of Agile Software Craftsmanship. Even bad code isn\'t clean, it can bring a development organization to its knees.',
    condition: 'Good',
    category: 'Technology',
    listingType: 'Exchange',
    exchangePreference: 'Programming or Tech books',
    image: 'https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=400&h=300&fit=crop',
    location: {
      type: 'Point',
      coordinates: [77.6412, 12.9082],
      address: 'HSR Layout, Bangalore',
      city: 'Bangalore',
      state: 'Karnataka'
    },
    views: 412,
    status: 'Active'
  },
  {
    title: 'Sapiens',
    author: 'Yuval Noah Harari',
    description: 'A Brief History of Humankind explores how Homo sapiens came to dominate the world and what the future might hold for us.',
    condition: 'New',
    category: 'Non-Fiction',
    listingType: 'Donate',
    image: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=400&h=300&fit=crop',
    location: {
      type: 'Point',
      coordinates: [77.5773, 12.9719],
      address: 'Jayanagar, Bangalore',
      city: 'Bangalore',
      state: 'Karnataka'
    },
    views: 534,
    status: 'Active'
  },
  {
    title: '1984',
    author: 'George Orwell',
    description: 'A dystopian social science fiction novel and cautionary tale about the dangers of totalitarianism.',
    condition: 'Fair',
    category: 'Fiction',
    listingType: 'Exchange',
    exchangePreference: 'Classic Literature',
    image: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=400&h=300&fit=crop',
    location: {
      type: 'Point',
      coordinates: [77.6408, 12.9352],
      address: 'Whitefield, Bangalore',
      city: 'Bangalore',
      state: 'Karnataka'
    },
    views: 198,
    status: 'Active'
  },
  {
    title: 'The Psychology of Money',
    author: 'Morgan Housel',
    description: 'Timeless lessons on wealth, greed, and happiness doing well with money isn\'t necessarily about what you know.',
    condition: 'Like New',
    category: 'Finance',
    listingType: 'Sell',
    price: 350,
    image: 'https://images.unsplash.com/photo-1589998059171-988d887df646?w=400&h=300&fit=crop',
    location: {
      type: 'Point',
      coordinates: [77.6101, 12.9889],
      address: 'Yelahanka, Bangalore',
      city: 'Bangalore',
      state: 'Karnataka'
    },
    views: 345,
    status: 'Active'
  },
  {
    title: 'A Brief History of Time',
    author: 'Stephen Hawking',
    description: 'From the Big Bang to Black Holes. A landmark volume in science writing by one of the great minds of our time.',
    condition: 'Good',
    category: 'Science',
    listingType: 'Exchange',
    exchangePreference: 'Science or Astronomy books',
    image: 'https://images.unsplash.com/photo-1516979187457-637abb4f9353?w=400&h=300&fit=crop',
    location: {
      type: 'Point',
      coordinates: [77.5385, 12.9698],
      address: 'Rajajinagar, Bangalore',
      city: 'Bangalore',
      state: 'Karnataka'
    },
    views: 467,
    status: 'Active'
  },
  {
    title: 'The Lean Startup',
    author: 'Eric Ries',
    description: 'How Today\'s Entrepreneurs Use Continuous Innovation to Create Radically Successful Businesses.',
    condition: 'Like New',
    category: 'Business',
    listingType: 'Sell',
    price: 425,
    image: 'https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=400&h=300&fit=crop',
    location: {
      type: 'Point',
      coordinates: [77.5568, 13.0097],
      address: 'Malleshwaram, Bangalore',
      city: 'Bangalore',
      state: 'Karnataka'
    },
    views: 223,
    status: 'Active'
  },
  {
    title: 'Thinking, Fast and Slow',
    author: 'Daniel Kahneman',
    description: 'A groundbreaking tour of the mind and explains the two systems that drive the way we think.',
    condition: 'Good',
    category: 'Non-Fiction',
    listingType: 'Exchange',
    exchangePreference: 'Psychology books',
    image: 'https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400&h=300&fit=crop',
    location: {
      type: 'Point',
      coordinates: [77.6211, 12.9140],
      address: 'BTM Layout, Bangalore',
      city: 'Bangalore',
      state: 'Karnataka'
    },
    views: 312,
    status: 'Active'
  },
  {
    title: 'The 7 Habits of Highly Effective People',
    author: 'Stephen Covey',
    description: 'Powerful lessons in personal change that have inspired millions.',
    condition: 'Good',
    category: 'Self-Help',
    listingType: 'Sell',
    price: 250,
    image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400&h=300&fit=crop',
    location: {
      type: 'Point',
      coordinates: [77.5937, 12.9279],
      address: 'Electronic City, Bangalore',
      city: 'Bangalore',
      state: 'Karnataka'
    },
    views: 178,
    status: 'Active'
  },
  {
    title: 'Zero to One',
    author: 'Peter Thiel',
    description: 'Notes on Startups, or How to Build the Future. Doing what we already know takes the world from 1 to n.',
    condition: 'Like New',
    category: 'Business',
    listingType: 'Exchange',
    exchangePreference: 'Startup or Business books',
    image: 'https://images.unsplash.com/photo-1553729459-efe14ef6055d?w=400&h=300&fit=crop',
    location: {
      type: 'Point',
      coordinates: [77.5946, 12.9716],
      address: 'Koramangala, Bangalore',
      city: 'Bangalore',
      state: 'Karnataka'
    },
    views: 267,
    status: 'Active'
  },
  {
    title: 'The Subtle Art of Not Giving a F*ck',
    author: 'Mark Manson',
    description: 'A Counterintuitive Approach to Living a Good Life. A refreshing slap for a generation.',
    condition: 'Good',
    category: 'Self-Help',
    listingType: 'Sell',
    price: 280,
    image: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=400&h=300&fit=crop',
    location: {
      type: 'Point',
      coordinates: [77.6408, 12.9352],
      address: 'Whitefield, Bangalore',
      city: 'Bangalore',
      state: 'Karnataka'
    },
    views: 389,
    status: 'Active'
  },
];

async function seedBooks() {
  try {
    console.log('🌱 Starting book seeding...\n');
    
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Register models
    const User = mongoose.models.User || mongoose.model('User', UserSchema);
    const Book = mongoose.models.Book || mongoose.model('Book', BookSchema);

    // Get users to assign as owners
    const users = await User.find().limit(5).lean();
    
    if (users.length === 0) {
      console.log('\n❌ No users found in database!');
      console.log('   Please create at least one user account first.');
      console.log('   You can register at: http://localhost:3000/register\n');
      await mongoose.connection.close();
      process.exit(1);
    }

    console.log(`✅ Found ${users.length} user(s) in database`);
    console.log(`   Users: ${users.map(u => u.email).join(', ')}\n`);

    // Clear existing books (optional - comment out if you want to keep existing)
    const deleteResult = await Book.deleteMany({});
    console.log(`🗑️  Deleted ${deleteResult.deletedCount} existing book(s)\n`);

    // Add owner to each book (cycle through users)
    const booksWithOwners = DUMMY_BOOKS.map((book, index) => ({
      ...book,
      owner: users[index % users.length]._id,
      likes: []
    }));

    // Insert books
    const insertedBooks = await Book.insertMany(booksWithOwners);
    
    console.log(`✅ Successfully seeded ${insertedBooks.length} books!\n`);
    
    // Display summary
    console.log('📚 Books Summary:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    insertedBooks.forEach((book, i) => {
      const owner = users.find(u => u._id.equals(book.owner));
      console.log(`   ${(i + 1).toString().padStart(2)}. "${book.title}" by ${book.author}`);
      console.log(`       Type: ${book.listingType.padEnd(10)} | Owner: ${owner?.name || 'Unknown'}`);
    });
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    // Category breakdown
    const categoryCount = {};
    insertedBooks.forEach(book => {
      categoryCount[book.category] = (categoryCount[book.category] || 0) + 1;
    });

    console.log('📊 Categories:');
    Object.entries(categoryCount).forEach(([cat, count]) => {
      console.log(`   ${cat}: ${count}`);
    });

    console.log('\n🎉 Seeding complete!');
    console.log('   Visit: http://localhost:3000/books\n');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Seeding failed:', error.message);
    console.error('\nFull error:', error);
    await mongoose.connection.close();
    process.exit(1);
  }
}

seedBooks();
