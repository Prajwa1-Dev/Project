// Filename: routes/index.js
const express = require('express');
const router = express.Router();

router.get('/', function(req, res, next) {
  // --- FIX: console.log must be at the start to confirm the route is hit ---
  console.log('✅ GET / route handler reached.'); 

  res.render('index', { 
    title: 'Welcome to ResQNet',
    errors: [],
    formData: {}
  });
});

module.exports = router;