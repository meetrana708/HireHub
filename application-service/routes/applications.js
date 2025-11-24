const express = require('express');
const Application = require('../models/Application');

const router = express.Router();

// GET /applications - list all applications
router.get('/', async (req, res) => {
  try {
    const applications = await Application.find();
    res.json(applications);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch applications' });
  }
});

// POST /applications - create a new application
router.post('/', async (req, res) => {
  try {
    const application = new Application(req.body);
    const saved = await application.save();
    res.status(201).json(saved);
  } catch (err) {
    console.error(err);
    res.status(400).json({ message: 'Failed to create application', error: err.message });
  }
});

// GET /applications/:id - get application by ID
router.get('/:id', async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    res.json(application);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch application', error: err.message });
  }
});

// GET /applications/job/:jobId - get applications for a specific job
router.get('/job/:jobId', async (req, res) => {
  try {
    const applications = await Application.find({ jobId: req.params.jobId });
    res.json(applications);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch applications for job', error: err.message });
  }
});

module.exports = router;