const Ambulance = require('../models/Ambulance');

exports.showDashboard = async (req, res) => {
  try {
    const ambulance = await Ambulance.findById(req.params.id)
      .populate('assignedEmergency'); // 'populate' fetches the linked emergency details

    if (!ambulance) {
      return res.status(404).render('error', { message: 'Ambulance not found.' });
    }

    res.render('ambulance/dashboard', {
      title: `Ambulance ${ambulance.vehicleNumber}`,
      ambulance: ambulance
    });
  } catch (error) {
    console.error("Ambulance dashboard error:", error);
    res.status(500).render('error', { message: 'Could not load ambulance dashboard.' });
  }
};