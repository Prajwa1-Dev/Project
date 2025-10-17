const { validationResult } = require('express-validator');
const crypto = require('crypto');
const Emergency = require('../models/Emergency');
const Ambulance = require('../models/Ambulance');
const Hospital = require('../models/Hospital');
const notifier = require('../utils/notifier');
const { pendingConfirmations } = require('../utils/scheduler');

// Utility function to calculate distance
function getDistance(coords1, coords2) {
  if (!coords1 || !coords2) return Infinity;
  const dx = coords1[0] - coords2[0];
  const dy = coords1[1] - coords2[1];
  return Math.sqrt(dx * dx + dy * dy);
}

// 🚑 CREATE EMERGENCY REPORT
exports.createEmergency = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).render('index', {
      title: 'Report Emergency',
      errors: errors.array(),
      formData: req.body
    });
  }

  try {
    const { description, longitude, latitude, guestContact } = req.body;
    const emergencyCoordinates = [parseFloat(longitude), parseFloat(latitude)];
    const emergencyLocationGeoJSON = { type: 'Point', coordinates: emergencyCoordinates };

    // Find nearest hospital
    const nearestHospital = await Hospital.findOne({
      location: { $nearSphere: { $geometry: emergencyLocationGeoJSON, $maxDistance: 50000 } }
    });
    if (!nearestHospital) {
      return res.status(503).render('error', { message: 'No hospitals found nearby.' });
    }

    // Find available ambulances nearby
    const availableAmbulances = await Ambulance.find({
      status: 'Available',
      currentLocation: { $nearSphere: { $geometry: emergencyLocationGeoJSON, $maxDistance: 50000 } }
    });
    if (availableAmbulances.length === 0) {
      return res.status(503).render('error', { message: 'No available ambulances found.' });
    }

    // Choose optimal ambulance
    const ambulancesWithMissionTime = availableAmbulances.map(ambulance => {
      const distAmbulanceToScene = getDistance(ambulance.currentLocation.coordinates, emergencyCoordinates);
      const distSceneToHospital = getDistance(emergencyCoordinates, nearestHospital.location.coordinates);
      return { ambulanceId: ambulance._id, totalMissionDistance: distAmbulanceToScene + distSceneToHospital };
    });
    const optimalChoice = ambulancesWithMissionTime.sort((a, b) => a.totalMissionDistance - b.totalMissionDistance)[0];
    const optimalAmbulance = await Ambulance.findById(optimalChoice.ambulanceId);

    // Generate tracking token
    const trackingToken = crypto.randomBytes(20).toString('hex');

    // Create emergency entry
    const newEmergency = new Emergency({
      description,
      guestContact,
      trackingToken,
      location: emergencyLocationGeoJSON,
      assignedAmbulance: optimalAmbulance._id,
      assignedHospital: nearestHospital._id,
      status: 'Dispatched'
    });

    // Update ambulance status
    optimalAmbulance.status = 'Assigned';
    optimalAmbulance.assignedEmergency = newEmergency._id;

    await Promise.all([newEmergency.save(), optimalAmbulance.save()]);

    // Notify hospital and add pending confirmation
    pendingConfirmations.set(newEmergency._id.toString(), {
      timestamp: Date.now(),
      previousHospitalId: nearestHospital._id
    });
    notifier.broadcastToRoom(nearestHospital._id.toString(), 'new-alert', newEmergency);

    // ✅ Redirect to tracking page with the correct token
    console.log("Redirecting to:", `/emergency/track/${newEmergency.trackingToken}`);
    res.redirect(`/emergency/track/${newEmergency.trackingToken}`);

  } catch (error) {
    console.error("Error in dispatch:", error);
    res.status(500).render('error', { message: 'Failed to process emergency report.' });
  }
};

// 📍 SHOW TRACKING PAGE
exports.showTrackingPage = async (req, res) => {
  try {
    // ✅ FIX: Find by trackingToken instead of ID
    const emergency = await Emergency.findOne({ trackingToken: req.params.token })
      .populate('assignedHospital assignedAmbulance');

    if (!emergency) {
      return res.status(404).render('error', { message: 'Tracking link not found or expired.' });
    }

    res.render('track', { title: 'Live Emergency Tracking', emergency });

  } catch (error) {
    console.error("Error showing tracking page:", error);
    res.status(500).render('error', { message: 'Could not load tracking page.' });
  }
};
