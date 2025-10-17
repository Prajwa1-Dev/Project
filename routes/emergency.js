const express = require('express');
const router = express.Router();
const upload = require('../config/multer');
const { body } = require('express-validator');
const emergencyController = require('../controllers/emergencyController');

// 🧭 POST route — report a new emergency
router.post(
  '/report',
  upload.single('image'),
  [
    body('description').notEmpty().withMessage('Description is required'),
    body('latitude').notEmpty().withMessage('Latitude is required'),
    body('longitude').notEmpty().withMessage('Longitude is required'),
  ],
  emergencyController.createEmergency
);

// 🗺️ GET route — live tracking by token
router.get('/track/:token', emergencyController.showTrackingPage);

module.exports = router;
