const express = require('express');
const router = express.Router();
const Admin = require('../module/adminScema');
const Client = require('../module/clientScema');
const Freelancer = require('../module/freelancerScema');
const Project = require('../module/projectScema'); // ✅ Import Project model
const { generateToken } = require('../jwt');

// ======================
// Admin Login
// ======================
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const admin = await Admin.findOne({ email });
    if (!admin) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = generateToken({ _id: admin._id, role: 'admin' });

    res.status(200).json({
      message: 'Admin logged in successfully',
      token,
      admin: {
        id: admin._id,
        email: admin.email,
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// ======================
// Get all clients
// ======================
router.get('/clients', async (req, res) => {
  try {
    const clients = await Client.find().select('-password');
    res.status(200).json(clients);
  } catch (error) {
    console.error('Error fetching clients:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// ======================
// Delete a client
// ======================
router.delete('/clients/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const deletedClient = await Client.findByIdAndDelete(id);

    if (!deletedClient) {
      return res.status(404).json({ error: 'Client not found' });
    }

    res.status(200).json({ message: 'Client deleted successfully' });
  } catch (error) {
    console.error('Error deleting client:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// ======================
// Get all freelancers
// ======================
router.get('/freelancers', async (req, res) => {
  try {
    const freelancers = await Freelancer.find().select('-password');
    res.status(200).json(freelancers);
  } catch (error) {
    console.error('Error fetching freelancers:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// ======================
// Delete a freelancer by ID
// ======================
router.delete('/freelancers/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const deletedFreelancer = await Freelancer.findByIdAndDelete(id);

    if (!deletedFreelancer) {
      return res.status(404).json({ error: 'Freelancer not found' });
    }

    res.status(200).json({ message: 'Freelancer deleted successfully' });
  } catch (error) {
    console.error('Error deleting freelancer:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// ======================
// Project Management
// ======================

// 1. Get all projects
router.get('/projects', async (req, res) => {
  try {
    const projects = await Project.find()
      .populate('postedBy', 'name email')
      .populate('assignedFreelancer', 'name email')
      .populate('applications.freelancer', 'name email');
    res.status(200).json(projects);
  } catch (error) {
    console.error('Error fetching projects:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// 2. Approve a project
router.put('/projects/:id/approve', async (req, res) => {
  try {
    const { id } = req.params;
    const project = await Project.findByIdAndUpdate(
      id,
      { adminApproved: true },
      { new: true }
    );

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    res.status(200).json({ message: 'Project approved successfully', project });
  } catch (error) {
    console.error('Error approving project:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// 3. Delete a project
router.delete('/projects/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const deletedProject = await Project.findByIdAndDelete(id);

    if (!deletedProject) {
      return res.status(404).json({ error: 'Project not found' });
    }

    res.status(200).json({ message: 'Project deleted successfully' });
  } catch (error) {
    console.error('Error deleting project:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
