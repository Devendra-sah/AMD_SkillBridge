const express = require('express');
const router = express.Router();
const axios = require('axios');
const { db } = require('../db/index');
const { jobs } = require('../db/schema');
const { eq } = require('drizzle-orm');

// GET /api/jobs - list all jobs
router.get('/', async (req, res) => {
  try {
    const allJobs = await db.select().from(jobs);
    res.json(allJobs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/jobs/:id - single job
router.get('/:id', async (req, res) => {
  try {
    const job = await db.select().from(jobs).where(eq(jobs.id, parseInt(req.params.id))).limit(1);
    if (!job.length) return res.status(404).json({ error: 'Job not found' });
    res.json(job[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/jobs/scrape - trigger Python LinkedIn scraper
router.post('/scrape', async (req, res) => {
  try {
    const { searchTerm = 'software engineer', location = 'India', count = 15 } = req.body;

    // Call Python AI service to scrape + extract skills
    const scraperRes = await axios.post(`${process.env.PYTHON_AI_URL}/scrape-jobs`, {
      search_term: searchTerm,
      location,
      results_wanted: count,
    }, { timeout: 90000 });

    const scrapedJobs = scraperRes.data.jobs;
    
    // Format jobs with consistent field names for frontend
    const formattedJobs = scrapedJobs.map(job => ({
      id: Math.random().toString(36).substr(2, 9), // temp ID for frontend
      title: job.title,
      company: job.company,
      location: job.location || location,
      requiredSkills: job.required_skills,
      preferredSkills: job.preferred_skills,
      experienceLevel: job.experience_level,
      description: job.description,
      sourceUrl: job.url || '',
    }));

    // Return jobs directly without saving to DB (avoid duplicates)
    res.json({ success: true, jobs: formattedJobs, total: formattedJobs.length });
  } catch (err) {
    console.error('Scrape error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/jobs - clear all jobs
router.delete('/', async (req, res) => {
  try {
    await db.delete(jobs);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
