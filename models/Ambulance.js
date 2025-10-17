const mongoose = require('mongoose');

const AmbulanceSchema = new mongoose.Schema({
  driverName: {
    type: String,
    required: true
  },
  vehicleNumber: {
    type: String,
    required: true,
    unique: true
  },
  status: {
    type: String,
    enum: ['Available', 'Assigned', 'Offline'],
    default: 'Offline',
    index: true
  },
  currentLocation: {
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
  assignedEmergency: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Emergency'
  }
}, {
  timestamps: true
});

AmbulanceSchema.index({ currentLocation: '2dsphere' });

module.exports = mongoose.model('Ambulance', AmbulanceSchema);