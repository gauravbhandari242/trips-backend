const express = require('express');
const router = express.Router();
const Callback = require('../models/Callback');
const nodemailer = require('nodemailer');

router.post('/', async (req, res) => {
  try {
    // 1. Pehle Database mein save karein
    const callbackRequest = await Callback.create(req.body);
    console.log("✅ DB Entry Saved:", callbackRequest._id);

    // 2. Transporter Setup (More Robust)
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS // App Password use karein
      }
    });

    // --- CONNECTION CHECK ---
    // Isse bina mail bheje pata chal jayega ki credentials sahi hain ya nahi
    try {
      await transporter.verify();
      console.log("🚀 Email Server Ready");
    } catch (verifyErr) {
      console.error("❌ Transporter Verify Fail:", verifyErr.message);
    }

    // 3. Email Content
    const mailOptions = {
      from: `"WanderOn Leads" <${process.env.EMAIL_USER}>`,
      to: process.env.ADMIN_EMAIL,
      subject: `📞 New Lead: ${req.body.name}`,
      html: `
        <div style="font-family: sans-serif; border: 2px solid #00bcd4; padding: 20px; border-radius: 15px;">
            <h2 style="color: #00bcd4;">WanderOn New Callback</h2>
            <p><strong>Name:</strong> ${req.body.name}</p>
            <p><strong>Phone:</strong> ${req.body.phone}</p>
            <p><strong>Email:</strong> ${req.body.email}</p>
            <p><strong>Message:</strong> ${req.body.message || 'No specific requirements'}</p>
            <hr />
            <p style="font-size: 11px; color: gray;">Saved to Database ID: ${callbackRequest._id}</p>
        </div>
      `
    };

    // 4. Email Send (Async)
    // Humne await use kiya hai taaki success response tabhi jaye jab mail chala jaye
    await transporter.sendMail(mailOptions);
    console.log("📧 Lead Email Sent Successfully");

    res.status(201).json({ 
      success: true, 
      message: "Data saved and Email sent!",
      data: callbackRequest 
    });

  } catch (error) {
    console.error("❌ Callback Route Error:", error.message);
    
    // Agar DB save ho gaya par email fail hua, toh bhi user ko 'partial success' bhej sakte hain
    res.status(400).json({ 
      success: false, 
      message: "Processing failed", 
      error: error.message 
    });
  }
});

module.exports = router;