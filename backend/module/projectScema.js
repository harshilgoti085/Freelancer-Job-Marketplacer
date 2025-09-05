const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },

  description: {
    type: String,
    required: true
  },

  budget: {
    type: Number,
    required: true
  },

  deadline: {
    type: Date
  },

  skillsRequired: {
    type: [String],
    default: []
  },

  postedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Client',  // or 'User' if using single user model
    required: true
  },

  status: {
    type: String,
    enum: ['open', 'in_progress', 'completed', 'cancelled'],
    default: 'open'
  },

  assignedFreelancer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Freelancer',
    default: null
  },

  applications: [{
    freelancer: { type: mongoose.Schema.Types.ObjectId, ref: 'Freelancer' },
    proposal: String,
    bidAmount: Number,
    appliedAt: { type: Date, default: Date.now }
  }],

  // ✅ Submission by freelancer
  submission: {
    filePath: { type: String },
    submittedAt: { type: Date }
  },

  // ✅ NEW: Admin Approval before showing project to freelancers
  adminApproved: {
    type: Boolean,
    default: false  // By default, project is hidden until admin approves
  },

  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Project = mongoose.model('Project', projectSchema);
module.exports = Project;
