const express = require('express');
const router = express.Router();
// Controller import karein
const { getTrips, addTrip } = require('../controllers/TripController'); 

// GET request
router.get('/', getTrips);

// POST request (Line 11 par error yahan aa raha hai)
router.post('/', addTrip); // Check karein ki addTrip yahan 'undefined' toh nahi

module.exports = router;