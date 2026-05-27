const mongoose = require('mongoose');

const tripSchema = new mongoose.Schema({
  title: { type: String, required: true },
  location: { type: String, required: true },
  price: { type: Number, required: true },
  duration: { type: String, required: true },
  description: String,
  mainImage: String,
  itinerary: [
    {
      day: Number,
      title: String,
      details: String
    }
  ],
  category: { type: String, enum: ['Himalayan', 'Weekend', 'International'] }
}, { timestamps: true });

module.exports = mongoose.model('Trip', tripSchema);