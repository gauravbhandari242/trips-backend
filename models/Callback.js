const mongoose = require('mongoose');

const callbackSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true },
  email: { type: String, required: true },
  message: { type: String },
  status: { type: String, default: 'Pending' } // Taaki admin track kar sake
}, { timestamps: true });

module.exports = mongoose.model('Callback', callbackSchema);
