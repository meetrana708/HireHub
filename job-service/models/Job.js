const mongoose = require('mongoose');

// Schema defining a job posting.  The fields are intentionally simple to
// illustrate the fundamentals of a typical applicant tracking system.  In
// production environments you would likely extend this model with
// additional fields such as job location, salary range, recruiter
// information and so forth.
const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  company: {
    type: String,
    required: true,
  },
  location: {
    type: String,
    required: true,
  },
  postedDate: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Job', jobSchema);