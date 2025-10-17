const mongoose = require('mongoose');

const AmbulanceSchema = new mongoose.Schema({
  name: { type: String, required: true },
  location: {
    lat: { type: Number, default: 0 },
    lng: { type: Number, default: 0 },
  },
  status: { type: String, default: "available" }, // available / busy / offline
  assignedEmergency: { type: mongoose.Schema.Types.ObjectId, ref: 'Emergency' },
});

module.exports = mongoose.model('Ambulance', AmbulanceSchema);
