// Filename: routes/emergency.js

const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const emergencyController = require('../controllers/emergencyController');
const upload = require('../config/multer'); // Your multer configuration

// GET route to display the report form
router.get('/report', emergencyController.showReportForm);

// POST route to handle the form submission
router.post(
  '/report',
  upload.single('photo'), // Multer middleware for file upload
  [ // Validation rules
    body('description').notEmpty().withMessage('Description is required.'),
    body('latitude').notEmpty().isFloat().withMessage('Valid latitude is required.'),
    body('longitude').notEmpty().isFloat().withMessage('Valid longitude is required.'),
    body('guestContact').notEmpty().withMessage('A contact number or email is required.')
  ],
  emergencyController.createEmergency // The controller handles the rest
);

// GET route for the unique guest tracking page
router.get('/track/:token', emergencyController.showTrackingPage);

module.exports = router;
