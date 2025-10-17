const mongoose = require('mongoose');

const HospitalSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  address: {
    type: String,
    required: true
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
  contactNumber: {
    type: String,
    required: true
  },
  bedAvailability: {
    type: String,
    enum: ['Accepting', 'Full', 'Unknown'],
    default: 'Unknown'
  }
}, {
  timestamps: true
});

HospitalSchema.index({ location: '2dsphere' });

module.exports = mongoose.model('Hospital', HospitalSchema);