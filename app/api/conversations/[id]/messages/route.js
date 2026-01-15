import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import dbConnect from '@/lib/db';
import Conversation from '@/models/Conversation';
import Message from '@/models/Message';
import mongoose from 'mongoose';

// GET - Fetch messages for a conversation
export async function GET(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    await dbConnect();

    const { id } = await params;

    console.log('📥 Fetching messages for conversation:', id);

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return new Response(
        JSON.stringify({ error: 'Invalid conversation ID' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Verify user is participant in this conversation
    const conversation = await Conversation.findOne({
      _id: id,
      participants: session.user.id
    })
      .populate('participants', 'name email image')
      .populate('book', 'title author image');

    if (!conversation) {
      return new Response(
        JSON.stringify({ error: 'Conversation not found or unauthorized' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Get messages that are not deleted or not deleted by current user
    const messages = await Message.find({ 
      conversation: id,
      $or: [
        { deleted: false },
        { deleted: true, deletedBy: { $ne: session.user.id } }
      ]
    })
      .populate('sender', 'name email image')
      .sort({ createdAt: 1 })
      .limit(100);

    console.log(`✅ Found ${messages.length} messages`);

    // Mark messages as read
    await Message.updateMany(
      {
        conversation: id,
        sender: { $ne: session.user.id },
        read: false
      },
      {
        $set: { read: true, readAt: new Date() }
      }
    );

    return new Response(
      JSON.stringify({ success: true, messages, conversation }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (e) {
    console.error('❌ Get messages error:', e);
    return new Response(
      JSON.stringify({ error: 'Failed to fetch messages', details: e.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}

// POST - Send a message
export async function POST(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    await dbConnect();

    const { id } = await params;
    const { text } = await req.json();

    console.log('📤 Sending message to conversation:', id);

    if (!text || !text.trim()) {
      return new Response(
        JSON.stringify({ error: 'Message text is required' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return new Response(
        JSON.stringify({ error: 'Invalid conversation ID' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Verify user is participant
    const conversation = await Conversation.findOne({
      _id: id,
      participants: session.user.id
    });

    if (!conversation) {
      return new Response(
        JSON.stringify({ error: 'Conversation not found or unauthorized' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Create message
    const message = await Message.create({
      conversation: id,
      sender: session.user.id,
      text: text.trim()
    });

    // Update conversation's last message
    await Conversation.findByIdAndUpdate(id, {
      lastMessage: {
        text: text.trim(),
        sender: session.user.id,
        timestamp: message.createdAt
      },
      updatedAt: new Date()
    });

    // Populate sender info
    const populatedMessage = await Message.findById(message._id)
      .populate('sender', 'name email image');

    console.log('✅ Message sent successfully');

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: populatedMessage,
        conversationId: id
      }),
      { status: 201, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (e) {
    console.error('❌ Send message error:', e);
    return new Response(
      JSON.stringify({ error: 'Failed to send message', details: e.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
