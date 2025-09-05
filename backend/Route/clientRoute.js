const express = require('express');
const router = express.Router();
const Client = require('../module/clientScema');
const Project = require('../module/projectScema');
const { generateToken, jwtAuthMiddleware } = require('../jwt');
const nodemailer = require('nodemailer');
const path = require("path");
const fs = require("fs");

// ============== In-Memory OTP Store ==============
const otpStore = new Map();

// ============== Nodemailer Config ==============
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'harshilgoti085@gmail.com',
    pass: 'mect vpjx jwid chgi'
  }
});

const sendOTP = async (email, otp) => {
  await transporter.sendMail({
    from: '"Freelance Pro" <harshilgoti085@gmail.com>',
    to: email,
    subject: 'Client OTP Verification',
    html: `<p>Your OTP is: <b>${otp}</b>. It will expire in 5 minutes.</p>`
  });
};

// 1️⃣ Client Signup - Send OTP
router.post('/register', async (req, res) => {
  const { name, email, password, companyName, phoneNumber, address } = req.body;

  try {
    const existing = await Client.findOne({ $or: [{ email }, { phoneNumber }] });
    if (existing) {
      return res.status(400).json({ error: 'Email or phone already exists' });
    }

    const otp = Math.floor(100000 + Math.random() * 900000);
    otpStore.set(email, {
      otp,
      data: { name, email, password, companyName, phoneNumber, address, role: 'client' },
      expires: Date.now() + 5 * 60 * 1000
    });

    await sendOTP(email, otp);
    res.status(200).json({ message: 'OTP sent to your email.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// 2️⃣ Verify OTP and Create Account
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
    const client = new Client(stored.data);
    await client.save();
    otpStore.delete(email);

    const token = generateToken(client);
    res.status(201).json({
      token,
      client: {
        id: client._id,
        name: client.name,
        email: client.email,
        companyName: client.companyName,
        phoneNumber: client.phoneNumber,
        address: client.address
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to create account' });
  }
});

// 3️⃣ Client Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const client = await Client.findOne({ email });
    if (!client) return res.status(400).json({ error: 'Invalid credentials' });

    const isMatch = await client.comparePassword(password);
    if (!isMatch) return res.status(400).json({ error: 'Invalid credentials' });

    const token = generateToken(client);
    res.cookie("token", token, {
      httpOnly: false,
      secure: false,
      sameSite: "Lax",
      maxAge: 24 * 60 * 60 * 1000
    });

    res.json({
      token,
      client: {
        id: client._id,
        name: client.name,
        email,
        companyName: client.companyName,
        phoneNumber: client.phoneNumber,
        address: client.address
      }
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// 4️⃣ Request Password Reset OTP
router.post('/request-password-reset', async (req, res) => {
  const { email } = req.body;
  const client = await Client.findOne({ email });
  if (!client) return res.status(400).json({ error: 'Email not registered' });

  const otp = Math.floor(100000 + Math.random() * 900000);
  otpStore.set(email, {
    otp,
    expires: Date.now() + 5 * 60 * 1000
  });

  await sendOTP(email, otp);
  res.json({ message: 'OTP sent to your email' });
});

// 5️⃣ Reset Password using OTP
router.post('/reset-password', async (req, res) => {
  const { email, otp, newPassword } = req.body;
  const stored = otpStore.get(email);

  if (!stored) return res.status(400).json({ error: 'No OTP found' });
  if (stored.expires < Date.now()) {
    otpStore.delete(email);
    return res.status(400).json({ error: 'OTP expired' });
  }
  if (stored.otp != otp) return res.status(400).json({ error: 'Invalid OTP' });

  const client = await Client.findOne({ email });
  if (!client) return res.status(404).json({ error: 'Client not found' });

  client.password = newPassword;
  await client.save();
  otpStore.delete(email);

  res.json({ message: 'Password reset successful' });
});

// 6️⃣ Get Client Info
router.get('/me', jwtAuthMiddleware, async (req, res) => {
  try {
    const client = await Client.findById(req.user.id).select('-password');
    if (!client) return res.status(404).json({ error: 'Client not found' });

    res.json(client);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// 7️⃣ Add Project
router.post('/addproject', jwtAuthMiddleware, async (req, res) => {
  try {
    if (req.user.role !== 'client') {
      return res.status(403).json({ error: 'Only clients can create projects' });
    }

    const { title, description, budget, deadline, skillsRequired } = req.body;

    const project = new Project({
      title,
      description,
      budget,
      deadline,
      skillsRequired,
      postedBy: req.user.id
    });

    await project.save();
    res.status(201).json({ message: 'Project created successfully', project });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ✅ Fetch all client projects
router.get('/projects', jwtAuthMiddleware, async (req, res) => {
  try {
    const projects = await Project.find({ postedBy: req.user.id })
      .populate('assignedFreelancer', 'name email')
      .sort({ createdAt: -1 });

    res.json({ success: true, projects });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// ✅ Fetch bids for a specific project
router.get('/project/:id/bids', jwtAuthMiddleware, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('applications.freelancer', 'name email');

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    res.json({ applications: project.applications || [] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch bids' });
  }
});

// ✅ Assign a freelancer to a project
router.put('/project/:id/assign', jwtAuthMiddleware, async (req, res) => {
  try {
    const { freelancerId } = req.body;
    const project = await Project.findById(req.params.id);

    if (!project) return res.status(404).json({ error: 'Project not found' });
    if (project.postedBy.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized to assign freelancer' });
    }

    project.assignedFreelancer = freelancerId;
    project.status = 'in_progress';
    await project.save();

    res.json({ message: 'Freelancer assigned successfully', project });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to assign freelancer' });
  }
});

// ✅ Download submitted work
router.get('/project/:id/download', jwtAuthMiddleware, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) return res.status(404).json({ error: 'Project not found' });
    if (project.postedBy.toString() !== req.user.id) {
      return res.status(403).json({ error: 'You are not authorized to download this file' });
    }

    if (!project.submission || !project.submission.filePath) {
      return res.status(400).json({ error: 'No submission available for this project' });
    }

    const filePath = path.join(__dirname, '..', project.submission.filePath);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'File not found on server' });
    }

    res.download(filePath, `Project-${project.title}.zip`);
  } catch (err) {
    console.error('Error downloading file:', err);
    res.status(500).json({ error: 'Server error' });
  }
});



// ✅ Mark project as completed
router.put('/project/:id/complete', jwtAuthMiddleware, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) return res.status(404).json({ error: 'Project not found' });
    if (project.postedBy.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    if (project.status !== 'in_progress') {
      return res.status(400).json({ error: 'Only in-progress projects can be completed' });
    }

    project.status = 'completed';
    await project.save();

    res.json({ message: 'Project marked as completed', project });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update status' });
  }
});




module.exports = router;
