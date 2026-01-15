import mongoose from 'mongoose';

const BookSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    author: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    isbn: { type: String, trim: true },
    publishYear: { type: String },
    language: { type: String, default: 'English' },
    pages: { type: Number },
    
    // Book Details
    condition: { 
      type: String, 
      enum: ['New', 'Like New', 'Good', 'Fair', 'Poor'],
      required: true 
    },
    category: { 
      type: String, 
      required: true,
      enum: [
        'Fiction', 'Non-Fiction', 'Science', 'Technology', 
        'Self-Help', 'Business', 'Finance', 'Biography',
        'History', 'Philosophy', 'Romance', 'Mystery',
        'Thriller', 'Fantasy', 'Science Fiction', 'Other'
      ]
    },
    
    // Listing Details
    listingType: { 
      type: String, 
      enum: ['Exchange', 'Sell', 'Donate'],
      required: true 
    },
    price: { type: Number, min: 0 }, // Only for 'Sell' type
    exchangePreference: { type: String }, // Only for 'Exchange' type
    
    // Images
    image: { type: String, required: true },
    images: [{ type: String }], // Multiple images
    
    // Owner
    owner: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'User',
      required: true 
    },
    
    // Location
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], default: [0, 0] }, // [longitude, latitude]
      address: { type: String },
      city: { type: String, required: true },
      state: { type: String },
    },
    
    // Stats
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    views: { type: Number, default: 0 },
    
    // Status - UPDATED to include Pending and Rejected
    status: { 
      type: String, 
      enum: ['Pending', 'Active', 'Exchanged', 'Sold', 'Donated', 'Unavailable', 'Rejected'],
      default: 'Pending' // Changed default to Pending for admin approval
    },
    
    // Admin Review - NEW FIELDS
    rejectionReason: { type: String }, // Reason if rejected by admin
    approvedBy: { 
      type: mongoose.Schema.Types.ObjectId, 
      ref: 'User' 
    }, // Admin who approved
    approvedAt: { type: Date }, // When approved
    reviewedAt: { type: Date }, // When reviewed (approved or rejected)
    
    // Featured
    isFeatured: { type: Boolean, default: false },
  },
  { 
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Indexes
BookSchema.index({ location: '2dsphere' });
BookSchema.index({ title: 'text', author: 'text', description: 'text' });
BookSchema.index({ category: 1, listingType: 1, status: 1 });
BookSchema.index({ owner: 1, status: 1 });
BookSchema.index({ status: 1, createdAt: -1 });

// Virtual for like count
BookSchema.virtual('likeCount').get(function() {
  return this.likes ? this.likes.length : 0;
});

// Virtual to check if approved
BookSchema.virtual('isApproved').get(function() {
  return this.status === 'Active';
});

// Virtual to check if pending
BookSchema.virtual('isPending').get(function() {
  return this.status === 'Pending';
});

// Clear cached model
delete mongoose.models.Book;

export default mongoose.model('Book', BookSchema);
