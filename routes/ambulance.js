const express = require('express');
const router = express.Router();
const ambulanceController = require('../controllers/ambulanceController');
const { isLoggedIn } = require('../middleware/authMiddleware');

// GET /ambulance/dashboard/:id
router.get('/dashboard/:id', isLoggedIn, ambulanceController.showDashboard);

module.exports = router;