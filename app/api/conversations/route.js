import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import dbConnect from '@/lib/db';
import Conversation from '@/models/Conversation';
import Message from '@/models/Message';

// Get all conversations for current user
export async function GET(req) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    await dbConnect();

    const conversations = await Conversation.find({
      participants: session.user.id
    })
      .populate('participants', 'name email image')
      .populate('book', 'title author image')
      .sort({ updatedAt: -1 });

    // Get unread message count for each conversation
    const conversationsWithUnread = await Promise.all(
      conversations.map(async (conv) => {
        const unreadCount = await Message.countDocuments({
          conversation: conv._id,
          sender: { $ne: session.user.id },
          read: false
        });

        return {
          ...conv.toObject(),
          unreadCount
        };
      })
    );

    return new Response(
      JSON.stringify({ success: true, conversations: conversationsWithUnread }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (e) {
    console.error('Get conversations error:', e);
    return new Response(
      JSON.stringify({ error: 'Failed to fetch conversations', details: e.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}

// Create or get existing conversation
export async function POST(req) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    await dbConnect();

    const { otherUserId, bookId } = await req.json();

    // Check if conversation already exists
    let conversation = await Conversation.findOne({
      participants: { $all: [session.user.id, otherUserId] }
    })
      .populate('participants', 'name email image')
      .populate('book', 'title author image');

    if (!conversation) {
      // Create new conversation
      conversation = await Conversation.create({
        participants: [session.user.id, otherUserId],
        book: bookId || null
      });

      conversation = await Conversation.findById(conversation._id)
        .populate('participants', 'name email image')
        .populate('book', 'title author image');
    }

    return new Response(
      JSON.stringify({ success: true, conversation }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (e) {
    console.error('Create conversation error:', e);
    return new Response(
      JSON.stringify({ error: 'Failed to create conversation', details: e.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
