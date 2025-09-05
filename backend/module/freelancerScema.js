const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const freelancerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },

  password: {
    type: String,
    required: true
  },

  role: {
    type: String,
    default: 'freelancer'
  },

  skills: {
    type: [String],
    default: []
  },

  bio: {
    type: String,
    default: ''
  },

  portfolio: {
    type: [String],
    default: []
  },

  hourlyRate: {
    type: Number,
    default: 0
  },

  experience: {
    type: String,
    default: ''
  },

  appliedProjects: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project'
  }],

  rating: {
    type: Number,
    default: 0
  },

  createdAt: {
    type: Date,
    default: Date.now
  }
});

// ✅ Pre-save hook to hash password once
freelancerSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err);
  }
});

// ✅ Compare password method
freelancerSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const Freelancer = mongoose.model('Freelancer', freelancerSchema);
module.exports = Freelancer;
