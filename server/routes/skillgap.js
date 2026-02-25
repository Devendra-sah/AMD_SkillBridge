const express = require('express');
const router = express.Router();
const axios = require('axios');
const { db } = require('../db/index');
const { users, jobs, skillGaps } = require('../db/schema');
const { eq } = require('drizzle-orm');

// POST /api/skillgap - compute skill gap for user vs job
router.post('/', async (req, res) => {
  try {
    const { userId, jobId } = req.body;

    const user = await db.select().from(users).where(eq(users.id, parseInt(userId))).limit(1);
    const job = await db.select().from(jobs).where(eq(jobs.id, parseInt(jobId))).limit(1);

    if (!user.length || !job.length) return res.status(404).json({ error: 'User or Job not found' });

    const userSkills = user[0].skills || [];
    const requiredSkills = job[0].requiredSkills || [];
    const preferredSkills = job[0].preferredSkills || [];

    // Call Python AI for gap analysis + roadmap
    const aiRes = await axios.post(`${process.env.PYTHON_AI_URL}/skill-gap`, {
      user_skills: userSkills,
      required_skills: requiredSkills,
      preferred_skills: preferredSkills,
      job_title: job[0].title,
    });

    const result = aiRes.data;

    // Save to DB
    const existing = await db.select().from(skillGaps)
      .where(eq(skillGaps.userId, parseInt(userId)))
      .limit(1);

    if (existing.length > 0) {
      await db.update(skillGaps).set({
        jobId: parseInt(jobId),
        matchScore: result.match_score,
        matchedSkills: result.matched_skills,
        missingSkills: result.missing_skills,
        roadmap: result.roadmap,
        estimatedWeeks: result.estimated_weeks,
        createdAt: new Date(),
      }).where(eq(skillGaps.id, existing[0].id));
    } else {
      await db.insert(skillGaps).values({
        userId: parseInt(userId),
        jobId: parseInt(jobId),
        matchScore: result.match_score,
        matchedSkills: result.matched_skills,
        missingSkills: result.missing_skills,
        roadmap: result.roadmap,
        estimatedWeeks: result.estimated_weeks,
      });
    }

    res.json(result);
  } catch (err) {
    console.error('Skill gap error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/skillgap/:userId - get latest gap analysis
router.get('/:userId', async (req, res) => {
  try {
    const gap = await db.select().from(skillGaps)
      .where(eq(skillGaps.userId, parseInt(req.params.userId)))
      .limit(1);
    res.json(gap[0] || null);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
