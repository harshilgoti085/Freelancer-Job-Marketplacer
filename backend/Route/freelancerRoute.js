const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');
const bcrypt = require("bcryptjs");
const multer = require("multer");
const path = require("path");
const Freelancer = require('../module/freelancerScema');
const Project = require('../module/projectScema');
const { generateToken, jwtAuthMiddleware } = require('../jwt');

// ==============================
// OTP Store (in-memory)
// ==============================
const otpStore = new Map();

// ==============================
// Nodemailer Setup
// ==============================
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'harshilgoti085@gmail.com',
    pass: 'mect vpjx jwid chgi' // ⚠️ Use App Password
  }
});

const sendOTP = async (email, otp) => {
  await transporter.sendMail({
    from: '"Freelance Pro" <harshilgoti085@gmail.com>',
    to: email,
    subject: 'OTP Verification',
    html: `<p>Your OTP is: <b>${otp}</b>. It will expire in 5 minutes.</p>`
  });
};

// ==============================
// Multer Setup for .zip uploads
// ==============================
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, "../harshil")); // Store in /harshil folder
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + "-" + file.originalname;
    cb(null, uniqueName);
  }
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (path.extname(file.originalname) !== ".zip") {
      return cb(new Error("Only .zip files are allowed"));
    }
    cb(null, true);
  }
});

// ==============================
// 1. Register with OTP
// ==============================
router.post('/register', async (req, res) => {
  const { name, email, password, skills, bio, portfolio, hourlyRate, experience } = req.body;

  try {
    const existing = await Freelancer.findOne({ email });
    if (existing) return res.status(400).json({ error: 'Email already exists' });

    const otp = Math.floor(100000 + Math.random() * 900000);

    otpStore.set(email, {
      otp,
      data: { name, email, password, skills, bio, portfolio, hourlyRate, experience },
      expires: Date.now() + 5 * 60 * 1000
    });

    await sendOTP(email, otp);
    res.status(200).json({ message: 'OTP sent to your email.' });
  } catch (err) {
    console.error('Error sending OTP:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ==============================
// 2. Verify OTP & Complete Signup
// ==============================
router.post('/verify-otp', async (req, res) => {
  const { email, otp } = req.body;
  const stored = otpStore.get(email);

  if (!stored) return res.status(400).json({ error: 'No OTP found' });
  if (stored.expires < Date.now()) {
    otpStore.delete(email);
    return res.status(400).json({ error: 'OTP expired' });
  }
  if (stored.otp != otp) return res.status(400).json({ error: 'Invalid OTP' });

  try {
    const freelancer = new Freelancer(stored.data);
    await freelancer.save();
    otpStore.delete(email);

    const token = generateToken(freelancer);
    res.status(201).json({
      token,
      freelancer: {
        id: freelancer._id,
        name: freelancer.name,
        email: freelancer.email
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create account' });
  }
});

// ==============================
// 3. Login
// ==============================
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const freelancer = await Freelancer.findOne({ email });
    if (!freelancer) return res.status(400).json({ error: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, freelancer.password);
    if (!isMatch) return res.status(400).json({ error: 'Invalid credentials' });

    const token = generateToken(freelancer);
    res.cookie("token", token, { httpOnly: true, sameSite: "lax" });
    res.json({ message: "Login successful" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ==============================
// 4. Request Password Reset
// ==============================
router.post('/request-password-reset', async (req, res) => {
  const { email } = req.body;
  const freelancer = await Freelancer.findOne({ email });
  if (!freelancer) return res.status(400).json({ error: 'Email not registered' });

  const otp = Math.floor(100000 + Math.random() * 900000);
  otpStore.set(email, { otp, expires: Date.now() + 5 * 60 * 1000 });

  await sendOTP(email, otp);
  res.json({ message: 'OTP sent to your email' });
});

// ==============================
// 5. Reset Password with OTP
// ==============================
router.post('/reset-password', async (req, res) => {
  const { email, otp, newPassword } = req.body;
  const stored = otpStore.get(email);

  if (!stored) return res.status(400).json({ error: 'No OTP found' });
  if (stored.expires < Date.now()) {
    otpStore.delete(email);
    return res.status(400).json({ error: 'OTP expired' });
  }
  if (stored.otp != otp) return res.status(400).json({ error: 'Invalid OTP' });

  const freelancer = await Freelancer.findOne({ email });
  if (!freelancer) return res.status(404).json({ error: 'User not found' });

  const hashedPassword = await bcrypt.hash(newPassword, 10);
  freelancer.password = hashedPassword;
  await freelancer.save();
  otpStore.delete(email);

  res.json({ message: 'Password reset successful' });
});

// ==============================
// 6. Profile (Protected)
// ==============================
router.get('/me', jwtAuthMiddleware, async (req, res) => {
  try {
    const freelancer = await Freelancer.findById(req.user.id).select('-password');
    if (!freelancer) return res.status(404).json({ error: 'Freelancer not found' });
    res.json(freelancer);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ==============================
// 7. Get Active Projects
// ==============================
// router.get("/projects/active", async (req, res) => {
//   try {
//     const projects = await Project.find({ status: "open" })
//       .populate("postedBy", "name email")
//       .sort({ createdAt: -1 });

//     res.status(200).json({ success: true, projects });
//   } catch (error) {
//     console.error("Error fetching active projects:", error);
//     res.status(500).json({ success: false, message: "Failed to fetch projects" });
//   }
// });


// ==============================
// 7. Get Active Projects (Only admin approved)
// ==============================
router.get("/projects/active", async (req, res) => {
  try {
    // Fetch projects that are open and adminApproved
    const projects = await Project.find({ status: "open", adminApproved: true })
      .populate("postedBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, projects });
  } catch (error) {
    console.error("Error fetching active projects:", error);
    res.status(500).json({ success: false, message: "Failed to fetch projects" });
  }
});

// ==============================
// 8. Bid on a Project
// ==============================
router.post("/bid/:projectId", jwtAuthMiddleware, async (req, res) => {
  try {
    const { projectId } = req.params;
    const { bidAmount, proposal } = req.body;

    const freelancerId = req.user.id;
    const role = req.user.role;

    if (role !== "freelancer") {
      return res.status(403).json({ message: "Only freelancers can bid" });
    }

    const project = await Project.findById(projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });

    const alreadyBid = project.applications.some(
      (app) => app.freelancer.toString() === freelancerId
    );

    if (alreadyBid) {
      return res.status(400).json({ message: "You have already bid on this project" });
    }

    project.applications.push({ freelancer: freelancerId, bidAmount, proposal });
    await project.save();

    res.json({ message: "Bid applied successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ==============================
// Current Freelancer Profile
// ==============================
router.get('/current', jwtAuthMiddleware, async (req, res) => {
  try {
    const freelancer = await Freelancer.findById(req.user.id)
      .select('name email skills bio portfolio hourlyRate experience rating createdAt');

    if (!freelancer) {
      return res.status(404).json({ error: 'Freelancer not found' });
    }

    res.json({ success: true, freelancer });
  } catch (err) {
    console.error('Error fetching current freelancer:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ==============================
// Get Assigned Projects
// ==============================
router.get('/projects/assigned', jwtAuthMiddleware, async (req, res) => {
  try {
    const freelancerId = req.user.id;
    const projects = await Project.find({ assignedFreelancer: freelancerId })
      .populate('postedBy', 'name email')
      .populate('assignedFreelancer', 'name email skills')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, projects });
  } catch (error) {
    console.error('Error fetching assigned projects:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// ==============================
// Submit Work Upload
// ==============================
router.post('/submit-work/:projectId', jwtAuthMiddleware, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    const project = await Project.findById(req.params.projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });

    // Save file path in project document
    const filePath = `/harshil/${req.file.filename}`;
    project.submission = {
      filePath,
      submittedAt: new Date()
    };
    await project.save();

    res.json({ message: "File uploaded successfully", filePath });
  } catch (err) {
    console.error("Submit work error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
