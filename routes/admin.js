const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { isAdmin } = require('../middleware/authMiddleware');

// GET /admin/dashboard - Protected route for admins only
router.get('/dashboard', isAdmin, adminController.showDashboard);

module.exports = router;