// const mongoose = require('mongoose');

// const EmergencySchema = new mongoose.Schema({
//   description: { type: String, required: true },
//   location: { type: String, required: true }, // For MVP we store as text; later can store {lat, lng}
//   mediaUrl: { type: String },                 // Optional media link
//   status: { type: String, default: "pending" }, // pending / verified / assigned
//   aiSummary: { type: String },               // Short summary from AI
//   priority: { type: Number, default: 0 },    // 0=low,1=medium,2=high
//   createdAt: { type: Date, default: Date.now },
// });

// module.exports = mongoose.model('Emergency', EmergencySchema);
const mongoose = require('mongoose');

const EmergencySchema = new mongoose.Schema({
  description: {
    type: String,
    required: true,
    trim: true
  },
  // UPGRADED: Using GeoJSON for location to support future geospatial queries 
  // (e.g., finding the nearest ambulance).
  location: {
    type: {
      type: String,
      enum: ['Point'],
      required: true
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      required: true
    }
  },
  mediaUrl: {
    type: String // Optional media link
  },
  // UPGRADED: Using an enum for status to ensure data consistency.
  status: {
    type: String,
    enum: ['Pending', 'Verified', 'Dispatched', 'Resolved', 'Fake'],
    default: 'Pending'
  },
  aiSummary: {
    type: String // Short summary from AI
  },
  priority: {
    type: Number,
    default: 0, // 0=low, 1=medium, 2=high
    index: true
  },
  // --- NEW & MODIFIED FIELDS FOR GUEST/USER TRACKING ---
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false // Now optional to allow for guest reports
  },
  guestContact: {
    type: String, // Stores phone or email from an anonymous reporter
    trim: true
  },
  trackingToken: {
    type: String,
    required: true,
    unique: true,
    index: true // Indexed for fast lookups via the tracking URL
  }
}, {
  // UPGRADED: This automatically adds `createdAt` and `updatedAt` fields.
  timestamps: true 
});

// Create a geospatial index for efficient location-based searches.
EmergencySchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Emergency', EmergencySchema);