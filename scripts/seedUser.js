import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.js'; // adjust path if needed

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://mohammadabuzar114_db_user:fLx6Yug8YcwhmIm5@cluster0.dh9awsv.mongodb.net/?appName=Cluster0';

const users = [
  {
    name: 'Admin User',
    email: 'admin@readx.com',
    password: 'admin123',
    role: 'admin',
    isVerified: true,
    location: { city: 'Delhi', country: 'India' }
  },
  {
    name: 'Rahul Sharma',
    email: 'rahul@example.com',
    password: 'rahul123',
    bio: 'Book lover and tech enthusiast',
    location: { city: 'Delhi', country: 'India' }
  },
  {
    name: 'Priya Singh',
    email: 'priya@example.com',
    password: 'priya123',
    bio: 'Avid reader of fiction novels',
    location: { city: 'Mumbai', country: 'India' }
  },
  {
    name: 'Amit Verma',
    email: 'amit@example.com',
    password: 'amit123',
    bio: 'Startup founder and reader',
    location: { city: 'Bangalore', country: 'India' }
  },
  {
    name: 'Neha Gupta',
    email: 'neha@example.com',
    password: 'neha123',
    bio: 'Enjoys self-help and business books',
    location: { city: 'Jaipur', country: 'India' }
  }
];

async function seedUsers() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ MongoDB connected');

    // Clear old users (optional)
    await User.deleteMany();
    console.log('🗑️ Old users removed');

    const hashedUsers = await Promise.all(
      users.map(async (user) => ({
        ...user,
        password: user.password
          ? await bcrypt.hash(user.password, 10)
          : undefined
      }))
    );

    await User.insertMany(hashedUsers);

    console.log('🌱 5 users seeded successfully!');
    process.exit();
  } catch (error) {
    console.error('❌ Seeder error:', error);
    process.exit(1);
  }
}

seedUsers();