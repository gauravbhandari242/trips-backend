const Booking = require("../models/Booking");
const nodemailer = require("nodemailer");

exports.createBooking = async (req, res) => {
  try {
    const {
      fullName,
      email,
      phone,
      travelDate,
      message,
      tripName,
      tripPrice,
      tripLocation,
    } = req.body;

    const booking = await Booking.create({
      fullName,
      email,
      phone,
      travelDate,
      message,
      tripName,
      tripPrice,
      tripLocation,
    });

    // EMAIL SYSTEM
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    // SEND EMAIL
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.ADMIN_EMAIL,
      subject: "🔥 New Trip Booking",

      html: `
        <h2>New Booking Received</h2>

        <p><b>Name:</b> ${fullName}</p>
        <p><b>Email:</b> ${email}</p>
        <p><b>Phone:</b> ${phone}</p>
        <p><b>Travel Date:</b> ${travelDate}</p>

        <hr />

        <p><b>Trip:</b> ${tripName}</p>
        <p><b>Price:</b> ₹${tripPrice}</p>
        <p><b>Location:</b> ${tripLocation}</p>

        <hr />

        <p><b>Message:</b> ${message || "No message"}</p>
      `,
    });

    console.log("✅ Booking Saved & Email Sent");

    res.status(201).json({
      success: true,
      message: "Booking successful",
      booking,
    });
  } catch (error) {
    console.log("❌ Booking Error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};