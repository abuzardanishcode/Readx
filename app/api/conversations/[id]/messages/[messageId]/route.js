import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';
import dbConnect from '@/lib/db';
import Message from '@/models/Message';
import Conversation from '@/models/Conversation';
import mongoose from 'mongoose';

// DELETE - Delete a message
export async function DELETE(req, { params }) {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session || !session.user) {
      return new Response(
        JSON.stringify({ error: 'Unauthorized' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      );
    }

    await dbConnect();

    const { id: conversationId, messageId } = await params;

    console.log('🗑️ Deleting message:', messageId, 'from conversation:', conversationId);

    if (!mongoose.Types.ObjectId.isValid(messageId)) {
      return new Response(
        JSON.stringify({ error: 'Invalid message ID' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Find the message
    const message = await Message.findOne({
      _id: messageId,
      conversation: conversationId
    });

    if (!message) {
      return new Response(
        JSON.stringify({ error: 'Message not found' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Check if user is the sender
    if (message.sender.toString() !== session.user.id.toString()) {
      return new Response(
        JSON.stringify({ error: 'You can only delete your own messages' }),
        { status: 403, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Soft delete - mark as deleted for this user
    await Message.findByIdAndUpdate(messageId, {
      $set: { deleted: true, deletedAt: new Date() },
      $addToSet: { deletedBy: session.user.id }
    });

    // Update conversation's last message if this was the last message
    const conversation = await Conversation.findById(conversationId);
    if (conversation.lastMessage && 
        conversation.lastMessage.text === message.text) {
      
      // Find the most recent non-deleted message
      const lastMessage = await Message.findOne({
        conversation: conversationId,
        deleted: false
      }).sort({ createdAt: -1 });

      if (lastMessage) {
        await Conversation.findByIdAndUpdate(conversationId, {
          lastMessage: {
            text: lastMessage.text,
            sender: lastMessage.sender,
            timestamp: lastMessage.createdAt
          }
        });
      } else {
        // No messages left, clear last message
        await Conversation.findByIdAndUpdate(conversationId, {
          $unset: { lastMessage: '' }
        });
      }
    }

    console.log('✅ Message deleted successfully');

    return new Response(
      JSON.stringify({ 
        success: true,
        messageId,
        conversationId
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (e) {
    console.error('❌ Delete message error:', e);
    return new Response(
      JSON.stringify({ error: 'Failed to delete message', details: e.message }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
