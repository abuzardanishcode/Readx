import mongoose from 'mongoose';

// Update this with your MongoDB URI
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://mohammadabuzar114_db_user:fLx6Yug8YcwhmIm5@cluster0.dh9awsv.mongodb.net/?appName=Cluster0';

// Forum Post Schema (inline for seeding)
const CommentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000
    },
    likes: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }]
  },
  { timestamps: true }
);

const ForumPostSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['Request', 'Offer', 'Discussion'],
      required: true
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 200
    },
    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000
    },
    bookNeeded: {
      type: String,
      trim: true
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    likes: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }],
    comments: [CommentSchema],
    status: {
      type: String,
      enum: ['Active', 'Closed', 'Resolved'],
      default: 'Active'
    },
    tags: [String],
    views: {
      type: Number,
      default: 0
    }
  },
  { 
    timestamps: true 
  }
);

// User Schema (simplified for seeding)
const UserSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String,
  image: String,
  role: { type: String, default: 'user' },
  isVerified: { type: Boolean, default: true },
  provider: String,
  bio: String,
  phone: String,
  location: {
    city: String,
    state: String,
    country: String,
    type: String
  },
  socialLinks: {
    facebook: String,
    twitter: String,
    instagram: String,
    linkedin: String
  }
}, { timestamps: true });

// Your actual user IDs
const USER_IDS = [
  '69e45c6e9ef73789e8d56bd9', // test Danish
  '69e45c6e9ef73789e8d56bda', // saif ali
  '69e45c6e9ef73789e8d56bdb', // Mohammad Abuzar
  '69e45c6e9ef73789e8d56bdc', // Mohammad Abuzar (Google)
  '69e45c6e9ef73789e8d56bdd'  // MOHAMMAD ABUZAR
];

const FORUM_POSTS = [
  {
    type: 'Request',
    title: 'Looking for Python Programming Books',
    description: `Hi everyone! 👋

I'm a beginner trying to learn Python and I'm looking for some good books to get started. I've heard great things about "Python Crash Course" and "Automate the Boring Stuff with Python".

If anyone has these books and is willing to exchange or sell them at a reasonable price, please let me know! I'm also open to recommendations for other beginner-friendly Python books.

Located in Sant Kabeer Nagar, UP. Can arrange shipping or meet if you're nearby.

Thanks in advance! 🐍📚`,
    bookNeeded: 'Python Crash Course, Automate the Boring Stuff with Python',
    views: 45
  },
  {
    type: 'Offer',
    title: 'Giving Away Business Books Collection - Free!',
    description: `Hey book lovers! 📚

I'm reorganizing my book collection and have around 10-15 business and self-help books that I'd love to give away to people who will actually read them.

Books include:
• Zero to One - Peter Thiel
• The Lean Startup - Eric Ries
• Thinking, Fast and Slow - Daniel Kahneman
• Atomic Habits - James Clear
• Deep Work - Cal Newport
• The 4-Hour Work Week - Tim Ferriss
• Good to Great - Jim Collins

All books are in good to excellent condition. First come, first served!

Please only contact if you're genuinely interested in reading them. Can ship anywhere in India at your cost. 😊`,
    bookNeeded: null,
    views: 128
  },
  {
    type: 'Discussion',
    title: 'Best Science Fiction Books of 2024?',
    description: `What are your top sci-fi recommendations from this year? 🚀

I just finished "Project Hail Mary" by Andy Weir and absolutely loved it! The blend of humor, science, and adventure was perfect. Now I'm looking for similar reads that came out in 2024.

I'm particularly interested in:
- Hard sci-fi with actual science
- Space exploration themes
- Character-driven stories
- Books that make you think

What have you read this year that blew your mind? Would love to hear your recommendations!

P.S. I've already read most of Andy Weir's other works, so looking for different authors to explore.`,
    bookNeeded: null,
    views: 89
  },
  {
    type: 'Request',
    title: 'Need Computer Science Books for B.Tech',
    description: `Hello everyone! 💻

I'm in my 2nd year of B.Tech (CSE) and looking for some standard textbooks. Budget is tight, so looking for used copies or exchanges.

📚 Books needed:
1. Data Structures and Algorithms in Java
2. Computer Networks - Tanenbaum
3. Operating System Concepts - Silberschatz
4. Database System Concepts

Books can have markings/highlights, that's completely fine! Just need them for reference and practice.

Located in UP. Can arrange pickup or pay for shipping.

Also open to PDF recommendations if anyone has good resources! 🙏`,
    bookNeeded: 'Data Structures, Computer Networks, Operating Systems, DBMS',
    views: 56
  },
  {
    type: 'Discussion',
    title: 'Book Club - Let\'s Discuss "Sapiens" This Weekend!',
    description: `Hey fellow bookworms! 📖

I've been wanting to start a virtual book club for a while now. Let's start with "Sapiens: A Brief History of Humankind" by Yuval Noah Harari.

📍 Platform: Google Meet (link will be shared)
⏰ When: This Sunday, 5:00 PM IST
💰 Free to join!

Whether you've finished the book or just started, everyone's welcome! We'll discuss:
- Key concepts and ideas
- What surprised us
- How it changed our perspective
- What we agreed/disagreed with

It's a great way to meet fellow readers and have meaningful discussions. Comment below if you're interested!

If this goes well, we can make it a monthly thing with different books! 🎉`,
    bookNeeded: null,
    views: 142
  },
  {
    type: 'Offer',
    title: 'Engineering Textbooks - Computer Science & IT',
    description: `Graduated last year and have engineering textbooks I no longer need! 🎓

Rather than letting them collect dust, I want to pass them to students who need them. All books are in good condition with my notes and important concepts marked.

Available books:
• C Programming - Yashavant Kanetkar
• Data Structures Using C - Reema Thareja
• Computer Organization - Carl Hamacher
• Digital Electronics - Morris Mano
• Software Engineering - Pressman
• TOC and Compiler Design books

Plus several solved question papers and lab manuals.

Free for students! Just pay for shipping if you're not nearby.

DM me if interested! 📚`,
    bookNeeded: null,
    views: 73
  },
  {
    type: 'Request',
    title: 'Looking for Indian Fiction - Contemporary Authors',
    description: `I want to explore more Indian literature! 🇮🇳

I've read Chetan Bhagat and some classics, but I want to discover more contemporary Indian authors writing in English.

Genres I enjoy:
- Contemporary fiction
- Historical fiction  
- Mystery/Thriller
- Short story collections

Looking to buy or exchange books. Also open to recommendations even if you don't have the books to sell!

Who are your favorite Indian authors? Let's discuss and share! 📚

Located in UP but happy to arrange shipping anywhere.`,
    bookNeeded: null,
    views: 67
  },
  {
    type: 'Discussion',
    title: 'Fantasy Series - Where Should I Start?',
    description: `I want to get into fantasy books! 🐉⚔️

Never really read fantasy (except Harry Potter), but I keep seeing people rave about these epic series. Where should a complete beginner start?

Options I'm considering:
1. The Lord of the Rings
2. Percy Jackson series  
3. The Name of the Wind
4. Mistborn trilogy
5. Wheel of Time

Looking for something that:
- Isn't too slow-paced
- Has good world-building
- Engaging from the start
- Not too many books (under 5-6)

What would you recommend for a fantasy newbie? Also, physical books or Kindle for these long series?

Help me choose! 🙏`,
    bookNeeded: null,
    views: 91
  },
  {
    type: 'Offer',
    title: 'Self-Help & Productivity Books Bundle',
    description: `I have a collection of self-help and productivity books that changed my perspective! 📈

Want to pass them forward to someone who's on their self-improvement journey:

Books available:
• Atomic Habits - James Clear
• The 7 Habits of Highly Effective People
• How to Win Friends and Influence People
• Deep Work - Cal Newport
• Thinking, Fast and Slow
• The Power of Now - Eckhart Tolle
• Man's Search for Meaning

All in good condition, some with my notes and highlights.

Free! Just looking for someone who will genuinely read and benefit from them.

Comment or DM if interested. Can ship anywhere (you pay shipping) 📦`,
    bookNeeded: null,
    views: 115
  },
  {
    type: 'Request',
    title: 'Preparing for GATE CS - Need Study Material',
    description: `Starting GATE CS 2026 preparation! 📚

Looking for standard books and previous years' papers. Budget constraint as I need multiple books:

📚 Priority:
• GATE CS Previous Years' Papers (last 10 years)
• Data Structures - Cormen (CLRS)
• Computer Networks - Forouzan
• DBMS - Korth
• Operating Systems - Galvin

Also looking for:
- Test series materials (Made Easy, ACE, etc.)
- Handwritten notes if anyone has
- Any preparation tips from GATE qualifiers!

Located in UP. Can meet or arrange shipping.

If you've cleared GATE and don't need these anymore, please consider helping a fellow aspirant! 🙏`,
    bookNeeded: 'GATE preparation books, CLRS, Forouzan',
    views: 88
  },
  {
    type: 'Discussion',
    title: 'Books That Actually Changed Your Life?',
    description: `Let's talk about genuinely life-changing books! 💡

Not just entertaining or informative - I mean books that fundamentally shifted your perspective or behavior.

For me:
1. "Atomic Habits" made me rethink how habits work
2. "Sapiens" changed how I see human history
3. "Man's Search for Meaning" gave me new perspective on suffering

Looking for more books that:
- Challenge your thinking
- Provide actionable insights
- Make lasting impact
- Are worth re-reading

What books genuinely changed YOU? Not what's popular or trendy, but what personally made a difference in your life?

Let's build a list of truly transformative reads! 👇`,
    bookNeeded: null,
    views: 178
  },
  {
    type: 'Offer',
    title: 'NCERT Books Collection - Class 11 & 12',
    description: `My JEE preparation is done and I have NCERT books I don't need anymore! 📚

Perfect for students starting their preparation:

Available:
• Physics Part 1 & 2 (Class 11, 12)
• Chemistry Part 1 & 2 (Class 11, 12)  
• Mathematics Part 1 & 2 (Class 11, 12)

All books are in excellent condition with important formulas and concepts highlighted.

Also have:
- Some solved example sheets
- Chapter-wise practice questions
- Formula sheets

Free for students! Just want to help someone the way others helped me.

Located in Sant Kabeer Nagar, UP. Can meet or ship (shipping charges applicable).

Comment if you need these! 📖`,
    bookNeeded: null,
    views: 134
  },
  {
    type: 'Discussion',
    title: 'Reading Goals 2025 - What\'s on Your List?',
    description: `New year approaching! What are your reading goals for 2025? 📚✨

I managed 18 books in 2024 (wanted 24 but life happened 😅). For 2025, I'm setting more realistic goals:

My 2025 goals:
📖 Read 20 books (mix of fiction & non-fiction)
🎯 Finish at least 2 classics I've been postponing
💻 Read 5 technical/professional development books
🌏 Explore more international authors

Also want to:
- Write reviews for each book
- Join a book club
- Re-read favorites instead of just hoarding new books

What about you? What are your reading goals for next year?

Any must-read recommendations for 2025? Let's motivate each other! 💪`,
    bookNeeded: null,
    views: 156
  },
  {
    type: 'Request',
    title: 'Looking for Web Development Books - Modern Stack',
    description: `Learning web development and need good books! 💻

I'm following online tutorials but want solid books for fundamentals and reference. Looking for:

Priority books:
• JavaScript: The Definitive Guide
• You Don't Know JS series
• Eloquent JavaScript
• Learning React (latest edition)
• Node.js books

Also interested in:
- CSS and responsive design
- Full-stack development
- Web security basics

Used books are fine! Just need good content for learning.

Located in UP. Can arrange pickup or pay for shipping.

Also, if anyone has coding books they've outgrown, I'd love to give them a new home! 📚

Any recommendations welcome too! 🙏`,
    bookNeeded: 'JavaScript books, React, Node.js',
    views: 72
  },
  {
    type: 'Discussion',
    title: 'Best Non-Fiction You\'ve Read Recently?',
    description: `Looking for non-fiction recommendations! 🧠

I usually read fiction but want to explore more non-fiction. Interested in:

Categories:
📚 Biography/Autobiography  
🧬 Science and Technology
💼 Business and Entrepreneurship
🧠 Psychology and Philosophy
🌍 History and Politics

Recently enjoyed:
- Sapiens by Yuval Noah Harari
- Atomic Habits by James Clear
- Steve Jobs biography

Looking for books that are:
✓ Well-researched but not too academic
✓ Engaging storytelling  
✓ Actionable insights (if self-help)
✓ Changes your perspective

What non-fiction books do you keep recommending to everyone? Drop your favorites below! 👇

Bonus: If you have copies to exchange, even better! 📖`,
    bookNeeded: null,
    views: 203
  }
];

// Comment templates with Indian context
const COMMENT_TEXTS = [
  "This is really helpful! Thanks for sharing. 📚",
  "I have this book! Let me know if you want to exchange or buy.",
  "Great discussion! I completely agree with your points.",
  "Count me in! How do we proceed from here?",
  "I'm interested! Can you share more details via DM?",
  "This is exactly what I was looking for. Thank you so much! 🙏",
  "Have you checked local libraries? Sometimes they have these books.",
  "I have a different opinion on this but interesting perspective!",
  "I'm from the same area! We can meet up if you want.",
  "Following this thread. Very useful discussion! 👀",
  "I've read this book and it's amazing! Highly recommend.",
  "Can we do this online? I'm not in the same city.",
  "DM sent! Let me know if you got it.",
  "I can ship it to you if you're okay with paying courier charges.",
  "Is this still available? Very interested!",
  "I'm also looking for similar books. Let me know if you find any!",
  "Thanks for the recommendation! Adding to my reading list.",
  "I borrowed this from library but would love to own a copy.",
  "Your notes would be really helpful! Can we arrange something?",
  "This discussion is gold! Bookmarking for future reference. 🔖"
];

async function seedForumWithUsers() {
  try {
    console.log('🌱 Starting forum seeding with your actual users...\n');
    
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');

    // Register models
    const User = mongoose.models.User || mongoose.model('User', UserSchema);
    const ForumPost = mongoose.models.ForumPost || mongoose.model('ForumPost', ForumPostSchema);

    // Clear existing forum posts only
    const deletedCount = await ForumPost.deleteMany({});
    console.log(`🗑️  Cleared ${deletedCount.deletedCount} existing forum posts\n`);

    // Verify users exist
    const userObjectIds = USER_IDS.map(id => new mongoose.Types.ObjectId(id));
    const users = await User.find({ _id: { $in: userObjectIds } }).lean();
    
    if (users.length === 0) {
      console.log('\n❌ No users found with the provided IDs!');
      console.log('   Available users in database:');
      const allUsers = await User.find().limit(10).lean();
      allUsers.forEach(user => {
        console.log(`   - ${user.name} (${user.email}) - ID: ${user._id}`);
      });
      console.log('\n   Please update USER_IDS in the script with correct IDs.\n');
      await mongoose.connection.close();
      process.exit(1);
    }
    
    console.log(`✅ Found ${users.length} users:`);
    users.forEach(user => {
      console.log(`   - ${user.name} (${user.email})`);
    });
    console.log('');

    // Create forum posts with comments
    console.log('📝 Creating forum posts...\n');
    
    for (let i = 0; i < FORUM_POSTS.length; i++) {
      const postData = FORUM_POSTS[i];
      const author = users[i % users.length]; // Rotate through users
      
      // Random likes (2-8 likes per post)
      const numLikes = Math.floor(Math.random() * 7) + 2;
      const likes = new Set();
      while (likes.size < Math.min(numLikes, users.length)) {
        const randomUser = users[Math.floor(Math.random() * users.length)];
        likes.add(randomUser._id);
      }

      // Random comments (1-4 comments per post)
      const numComments = Math.floor(Math.random() * 4) + 1;
      const comments = [];
      
      for (let j = 0; j < numComments; j++) {
        const commentAuthor = users[Math.floor(Math.random() * users.length)];
        const commentText = COMMENT_TEXTS[Math.floor(Math.random() * COMMENT_TEXTS.length)];
        
        // Random timestamp for comment (within last 3 days)
        const commentDaysAgo = Math.random() * 3;
        const commentDate = new Date();
        commentDate.setDate(commentDate.getDate() - commentDaysAgo);
        
        comments.push({
          user: commentAuthor._id,
          text: commentText,
          likes: [],
          createdAt: commentDate,
          updatedAt: commentDate
        });
      }

      // Create post with random timestamp in last 10 days
      const daysAgo = Math.floor(Math.random() * 10);
      const hoursAgo = Math.floor(Math.random() * 24);
      const createdAt = new Date();
      createdAt.setDate(createdAt.getDate() - daysAgo);
      createdAt.setHours(createdAt.getHours() - hoursAgo);

      await ForumPost.create({
        ...postData,
        author: author._id,
        likes: Array.from(likes),
        comments: comments.sort((a, b) => a.createdAt - b.createdAt),
        status: 'Active',
        createdAt,
        updatedAt: createdAt
      });
      
      console.log(`   ✓ Created "${postData.title}" by ${author.name}`);
      console.log(`     - ${likes.size} likes, ${comments.length} comments, ${postData.views} views`);
    }

    // Show summary
    const totalPosts = await ForumPost.countDocuments();
    const totalComments = await ForumPost.aggregate([
      { $project: { commentCount: { $size: '$comments' } } },
      { $group: { _id: null, total: { $sum: '$commentCount' } } }
    ]);
    const totalLikes = await ForumPost.aggregate([
      { $project: { likeCount: { $size: '$likes' } } },
      { $group: { _id: null, total: { $sum: '$likeCount' } } }
    ]);

    console.log('\n' + '━'.repeat(50));
    console.log('📊 SEEDING SUMMARY');
    console.log('━'.repeat(50));
    console.log(`✅ Total Users: ${users.length}`);
    console.log(`✅ Total Posts: ${totalPosts}`);
    console.log(`✅ Total Comments: ${totalComments[0]?.total || 0}`);
    console.log(`✅ Total Likes: ${totalLikes[0]?.total || 0}`);
    console.log('━'.repeat(50));
    console.log('\n🎉 Forum seeding completed successfully!');
    console.log('🚀 Visit: http://localhost:3000/forum\n');
    
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Seeding error:', error.message);
    console.error('\nFull error:', error);
    await mongoose.connection.close();
    process.exit(1);
  }
}

// Run the seed function
seedForumWithUsers();
