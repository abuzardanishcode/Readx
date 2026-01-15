import mongoose from 'mongoose';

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

// Indexes for search and filtering
ForumPostSchema.index({ title: 'text', description: 'text' });
ForumPostSchema.index({ type: 1, status: 1 });
ForumPostSchema.index({ author: 1 });
ForumPostSchema.index({ createdAt: -1 });

// Clear cached model
delete mongoose.models.ForumPost;
delete mongoose.models.Comment;

export default mongoose.model('ForumPost', ForumPostSchema);
