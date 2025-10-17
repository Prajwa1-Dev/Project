const mongoose = require('mongoose');

const EmergencySchema = new mongoose.Schema({
  description: {
    type: String,
    required: true,
    trim: true
  },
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
  reportedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false // Optional for guest reports
  },
  guestContact: {
    type: String, // Stores phone or email from an anonymous reporter
    trim: true
  },
  trackingToken: {
    type: String,
    required: true,
    unique: true,
    index: true // Indexed for fast lookups
  },
  // --- FINAL ADDITIONS FOR AUTO-DISPATCH ---
  assignedAmbulance: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Ambulance'
  },
  assignedHospital: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Hospital'
  }
}, {
  timestamps: true // Automatically adds `createdAt` and `updatedAt`
});

// Create a geospatial index for efficient location-based searches.
EmergencySchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Emergency', EmergencySchema);