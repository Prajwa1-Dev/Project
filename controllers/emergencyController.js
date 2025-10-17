const { validationResult } = require('express-validator');
const Emergency = require('../models/Emergency');
const crypto = require('crypto');
const axios = require('axios');
const notifier = require('../utils/notifier');



/**
 * Displays the emergency reporting form.
 * Handles GET /report
 */
exports.showReportForm = (req, res) => {
  res.render('report', {
    title: 'Report Emergency',
    errors: [],
    formData: {}
  });
};

/**
 * Creates a new emergency report from a guest or logged-in user.
 * Handles POST /report
 */
exports.createEmergency = async (req, res) => {

  console.log('Form data received:', req.body);
  // 1. Validate form fields
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).render('report', {
      title: 'Report Emergency',
      errors: errors.array(),
      formData: req.body // Send back old data to re-populate the form
    });
    
  }
  console.log('Form data received:', req.body);

  try {
    const { description, longitude, latitude, guestContact } = req.body;

    // 2. Generate AI Summary
    let aiSummary = "Summary not available.";
    try {
      const aiResponse = await axios.post(
        'https://api-inference.huggingface.co/models/facebook/bart-large-cnn',
        { inputs: description },
        { headers: { Authorization: `Bearer ${process.env.HUGGINGFACE_API_KEY}` } }
      );
      aiSummary = aiResponse.data[0]?.summary_text || "No summary available.";
    } catch (err) {
      console.warn("AI summary API failed, continuing without it.");
    }

    // 3. Prepare the new emergency document
    const trackingToken = crypto.randomBytes(20).toString('hex');
    const newEmergency = new Emergency({
      description,
      guestContact,
      trackingToken,
      aiSummary,
      location: {
        type: 'Point',
        coordinates: [parseFloat(longitude), parseFloat(latitude)]
      },
      mediaUrl: req.file ? `/uploads/${req.file.filename}` : null,
      reportedBy: req.user ? req.user.id : null
    });

    // 4. Save to database
    const savedEmergency = await newEmergency.save();

    // 5. Redirect to unique tracking page
    res.redirect(`/track/${savedEmergency.trackingToken}`);

  } catch (error) {
    console.error("Error creating emergency:", error);
    res.status(500).render('error', { message: 'Failed to report emergency.' });
  }
};

/**
 * Displays the unique tracking page for a given emergency.
 * Handles GET /track/:token
 */
exports.showTrackingPage = async (req, res) => {
  try {
    const emergency = await Emergency.findOne({ trackingToken: req.params.token });
    if (!emergency) {
      return res.status(404).render('error', { message: 'Tracking link not found or expired.' });
    }
    res.render('track', {
      title: 'Live Emergency Tracking',
      emergency
    });
  } catch (error) {
    console.error("Error showing tracking page:", error);
    res.status(500).render('error', { message: 'Could not load tracking page.' });
  }
};

/**
 * Handles an admin action to dispatch an ambulance.
 */
exports.dispatchAmbulance = async (req, res) => {
  try {
    const { emergencyId } = req.params;
    const emergency = await Emergency.findById(emergencyId);

    if (!emergency) {
      return res.status(404).json({ message: 'Emergency not found' });
    }

    emergency.status = 'Dispatched';
    await emergency.save();

    const updateData = {
      emergencyId: emergency._id,
      status: emergency.status,
      ambulance: { eta: 15 } // Placeholder ETA
    };

    if (emergency.reportedBy) {
      notifier.sendStatusUpdate(emergency.reportedBy.toString(), updateData);
    }
    
    notifier.broadcastToRoom(emergency.trackingToken, 'locationUpdate', updateData);

    res.status(200).json({ message: 'Ambulance dispatched successfully', emergency });
  } catch (error) {
    console.error("Dispatch Error:", error);
    res.status(500).json({ message: 'Server error' });
  }
};