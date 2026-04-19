import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: function() {
        return !this.provider; // Password required only for email/password auth
      }
    },
    resetPasswordToken: { 
      type: String,
      default: undefined
    },
    resetPasswordExpires: { 
      type: Date,
      default: undefined
    },
    image: {
      type: String,
      default: null
    },
    phone: {
      type: String,
      trim: true
    },
    bio: {
      type: String,
      maxlength: 500
    },
    location: {
      city: String,
      state: String,
      country: {
        type: String,
        default: 'India'
      }
    },
    socialLinks: {
      facebook: String,
      twitter: String,
      instagram: String,
      linkedin: String
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user'
    },
    status: { 
      type: String, 
      enum: ['active', 'suspended'], 
      default: 'active' 
    },
    isVerified: {
      type: Boolean,
      default: false
    },
    provider: {
      type: String,
      enum: ['credentials', 'google', 'github'],
      default: 'credentials'
    }
  },
  { 
    timestamps: true 
  }
);

// Clear cached model
delete mongoose.models.User;

export default mongoose.model('User', UserSchema);
