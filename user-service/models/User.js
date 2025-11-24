const mongoose = require('mongoose');

// This schema stores basic user profile data.  For a real-world
// application you would likely have separate models for recruiters and
// candidates and integrate proper authentication/authorization.  Here,
// we keep it minimal to serve as a demonstration.
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  role: {
    type: String,
    enum: ['candidate', 'recruiter'],
    default: 'candidate',
  },
  bio: {
    type: String,
  },
  resumeLink: {
    type: String,
  },
  createdDate: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('User', userSchema);