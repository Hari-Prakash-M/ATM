
require('dotenv').config();
const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');

const app = express();
app.use(cors()); // Allow requests from your frontend
app.use(express.json());

// In-memory storage for OTPs. In a real app, use a database.
const otpStore = {};

// Configure your email service provider
// I'm using Gmail as an example. You MUST use an "App Password" for this.
// See: https://support.google.com/accounts/answer/185833
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER, // Your Gmail address from .env file
    pass: process.env.EMAIL_PASS, // Your Gmail App Password from .env file
  },
});

// Endpoint to send OTP
app.post('/send-otp', (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ success: false, message: 'Email is required.' });
  }

  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  const expires = Date.now() + 2 * 60 * 1000; // Expires in 2 minutes

  otpStore[email] = { otp, expires };

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'Your ATM Verification Code',
    text: `Your one-time password is: ${otp}\nIt will expire in 2 minutes.`,
  };

  transporter.sendMail(mailOptions, (error, info) => {
    if (error) {
      console.error('Error sending email:', error);
      return res.status(500).json({ success: false, message: 'Failed to send OTP.' });
    }
    console.log(`OTP sent to ${email}: ${otp}`);
    res.status(200).json({ success: true, message: 'OTP sent successfully.' });
  });
});

// Endpoint to verify OTP
app.post('/verify-otp', (req, res) => {
  const { email, otp } = req.body;
  const stored = otpStore[email];

  if (!stored) {
    return res.status(400).json({ success: false, message: 'OTP not found. It may have expired.' });
  }

  if (Date.now() > stored.expires) {
    delete otpStore[email];
    return res.status(400).json({ success: false, message: 'OTP has expired.' });
  }

  if (stored.otp === otp) {
    delete otpStore[email]; // OTP is single-use
    return res.status(200).json({ success: true, message: 'Verification successful.' });
  }

  res.status(400).json({ success: false, message: 'Invalid OTP.' });
});

const PORT = 3001;
app.listen(PORT, () => {
  console.log(`ATM backend server running on http://localhost:${PORT}`);
});
