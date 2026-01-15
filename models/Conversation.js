import mongoose from 'mongoose';

const ConversationSchema = new mongoose.Schema(
  {
    participants: [
      { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User',
        required: true 
      }
    ],
    lastMessage: {
      text: String,
      sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      timestamp: Date
    },
    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book'
    }
  },
  { 
    timestamps: true 
  }
);

// Index for finding conversations between two users
ConversationSchema.index({ participants: 1 });

// Clear cached model
delete mongoose.models.Conversation;

export default mongoose.model('Conversation', ConversationSchema);
