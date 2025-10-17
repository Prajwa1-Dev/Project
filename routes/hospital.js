const express = require('express');
const router = express.Router();
const hospitalController = require('../controllers/hospitalController');
const { isLoggedIn } = require('../middleware/authMiddleware');

// GET /hospital/dashboard/:id - A unique, protected dashboard for each hospital
router.get('/dashboard/:id', isLoggedIn, hospitalController.showDashboard);

// POST /hospital/emergency/:id/reject - Handles the reject action
router.post('/emergency/:id/reject', isLoggedIn, hospitalController.rejectEmergency);

module.exports = router;