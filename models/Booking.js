const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
    },

    email: {
      type: String,
      required: true,
    },

    phone: {
      type: String,
      required: true,
    },

    travelDate: {
      type: String,
      required: true,
    },

    message: {
      type: String,
    },

    tripName: {
      type: String,
      required: true,
    },

    tripPrice: {
      type: String,
      required: true,
    },

    tripLocation: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Booking", bookingSchema);