const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const nodemailer = require('nodemailer');

// Model Imports
const Enquiry = require('./models/Enquiry');
// const Trip = require('./models/Trip'); // Uncomment if you have a Trip model

// Route Imports
const bookingRoutes = require('./routes/bookingRoutes');
const tripRoutes = require('./routes/tripRoutes');
const callbackRoutes = require('./routes/callbackRoutes'); 
const errorHandler = require('./middleware/error');

dotenv.config();
const app = express();

// --- 1. Middleware ---
app.use(cors({ 
  origin: '*', 
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- 2. Nodemailer Transporter Setup ---
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER, 
    pass: process.env.EMAIL_PASS, // 16-digit App Password
  },
});

// Verify email connection
transporter.verify((error, success) => {
  if (error) console.log("❌ Email System Error:", error.message);
  else console.log("✅ Email System: Ready to send leads");
});

// --- 3. Razorpay Instance ---
const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_So0tf2lkj0zkTH',
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});

// --- 4. API ROUTES ---

// Enquiry Route (Captures leads from Contact & Customized Trip Forms)
app.post('/api/enquiry', async (req, res, next) => {
  try {
    const { name, email, phone, tripInterest, destination, date, travelers, message, source } = req.body;

    if (!name || !email || !phone) {
      return res.status(400).json({ 
        success: false, 
        message: "Required fields missing: Name, Email, and Phone are mandatory." 
      });
    }

    // Save to Database
    const newEnquiry = await Enquiry.create({
      name,
      email,
      phone,
      tripInterest: tripInterest || destination || 'General Inquiry',
      destination: destination || tripInterest,
      date,
      travelers,
      message,
      source: source || 'Website_Lead'
    });

    console.log(`\n✨ [LEAD CAPTURED] -> Name: ${name} | ID: ${newEnquiry._id}`);

    // Send Email Notification
    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_USER, // Sends the lead to your own inbox
      subject: `🚀 New Lead: ${name} - ${destination || 'Inquiry'}`,
      html: `
        <div style="font-family: Arial, sans-serif; border: 1px solid #00bcd4; padding: 20px; border-radius: 10px;">
          <h2 style="color: #00bcd4; border-bottom: 2px solid #eee; padding-bottom: 10px;">WanderOn Trip Inquiry</h2>
          <p><strong>Customer:</strong> ${name}</p>
          <p><strong>Phone:</strong> ${phone}</p>
          <p><strong>Email:</strong> ${email}</p>
          <hr style="border:none; border-top:1px solid #eee;">
          <p><strong>Destination:</strong> ${destination || tripInterest || 'Not Specified'}</p>
          <p><strong>Travel Date:</strong> ${date || 'Not Provided'}</p>
          <p><strong>Travelers:</strong> ${travelers || 'N/A'}</p>
          <p><strong>Message:</strong> ${message || 'No specific notes.'}</p>
          <p style="font-size: 10px; color: #aaa; margin-top: 20px;">Source: ${source || 'Form Submission'}</p>
        </div>
      `
    };

    transporter.sendMail(mailOptions, (err, info) => {
      if (err) console.log("❌ Mail Send Error:", err.message);
      else console.log("📧 Notification Email Sent!");
    });

    res.status(201).json({ 
      success: true, 
      message: "Form submitted successfully!",
      enquiryId: newEnquiry._id 
    });
  } catch (error) {
    next(error);
  }
});

// Razorpay Order Route
app.post('/api/razorpay/create-order', async (req, res) => {
  try {
    const { amount, currency = "INR" } = req.body;
    const cleanAmount = typeof amount === 'string' ? parseFloat(amount.replace(/,/g, '')) : amount;

    if (!cleanAmount || cleanAmount <= 0) {
      return res.status(400).json({ success: false, message: "Invalid amount" });
    }

    const options = {
      amount: Math.round(cleanAmount * 100), 
      currency,
      receipt: `wander_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);
    res.status(200).json({ success: true, order });
  } catch (error) {
    console.error("❌ Razorpay Order Error:", error);
    res.status(500).json({ success: false, error: "Payment initiation failed" });
  }
});

// Razorpay Verification Route
app.post('/api/razorpay/verify-payment', (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    const secret = process.env.RAZORPAY_KEY_SECRET;
    
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(body.toString())
      .digest("hex");

    if (expectedSignature === razorpay_signature) {
      res.status(200).json({ success: true, message: "Payment Verified" });
    } else {
      res.status(400).json({ success: false, message: "Invalid Signature" });
    }
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// --- 5. Mount Other Routes ---
app.use('/api/bookings', bookingRoutes);
app.use('/api/trips', tripRoutes);
app.use('/api/callbacks', callbackRoutes);

// Health Check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'UP', db: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected' });
});

// Global Error Handler
app.use(errorHandler);

// --- 6. Server Start ---
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

mongoose.set('strictQuery', false);

const startServer = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("📂 MongoDB: Connected Successfully");

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`\n=========================================`);
      console.log(`🚀 Server Running: http://localhost:${PORT}`);
      console.log(`📡 Network Access: http://172.20.10.8:${PORT}`);
      console.log(`=========================================\n`);
    });
  } catch (err) {
    console.error("❌ Startup Error:", err.message);
    process.exit(1);
  }
};

startServer();

// Add this to server.js
app.post('/api/newsletter', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: "Email is required" });
    }

    console.log("New Subscriber:", email);

    // Send a JSON response (This prevents the SyntaxError)
    res.status(200).json({ success: true, message: "Subscribed!" });
  } catch (err) {
    res.status(500).json({ success: false, message: "Internal Server Error" });
  }
});