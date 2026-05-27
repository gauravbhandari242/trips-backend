// routes/bookingRoutes.js
const express = require('express');
const { createBooking } = require('../controllers/bookingController');

const router = express.Router();

// 'protect' ko temporary hata diya taaki bina login ke test ho sake
router.post('/', createBooking); 

module.exports = router;