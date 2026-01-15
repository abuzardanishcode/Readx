import mongoose from 'mongoose';

const MessageSchema = new mongoose.Schema(
  {
    conversation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Conversation',
      required: true
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    text: {
      type: String,
      required: true,
      trim: true
    },
    read: {
      type: Boolean,
      default: false
    },
    readAt: Date,
    deleted: {
      type: Boolean,
      default: false
    },
    deletedBy: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }],
    deletedAt: Date
  },
  { 
    timestamps: true 
  }
);

// Index for efficient message queries
MessageSchema.index({ conversation: 1, createdAt: -1 });

// Clear cached model
delete mongoose.models.Message;

export default mongoose.model('Message', MessageSchema);
