// models/IPGeolocation.js
import mongoose from 'mongoose';

const IPGeolocationSchema = new mongoose.Schema(
  {
    ip: { 
      type: String, 
      required: true, 
      unique: true,
      index: true 
    },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    city: { type: String },
    region: { type: String },
    country: { type: String },
    country_code: { type: String },
    postal: { type: String },
    timezone: { type: String },
    
    // Cache expiry
    expiresAt: { 
      type: Date, 
      default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      index: { expires: 0 } // TTL index - auto delete
    }
  },
  { timestamps: true }
);

// Index for auto-deletion of expired records
IPGeolocationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export default mongoose.models.IPGeolocation || mongoose.model('IPGeolocation', IPGeolocationSchema);
