const express = require('express');
const router = express.Router();
const axios = require('axios');
const { db } = require('../db/index');
const { challenges, submissions } = require('../db/schema');
const { eq, asc, desc } = require('drizzle-orm');

// GET /api/challenges - list all challenges
router.get('/', async (req, res) => {
  try {
    const all = await db.select().from(challenges);
    res.json(all);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/challenges/:id
router.get('/:id', async (req, res) => {
  try {
    const ch = await db.select().from(challenges).where(eq(challenges.id, parseInt(req.params.id))).limit(1);
    if (!ch.length) return res.status(404).json({ error: 'Challenge not found' });
    res.json(ch[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/challenges/submit - submit GitHub repo for challenge
router.post('/submit', async (req, res) => {
  try {
    const { challengeId, userId, userName, githubLink } = req.body;

    // Extract owner/repo from link
    const match = githubLink.match(/github\.com\/([^/]+)\/([^/]+)/);
    if (!match) return res.status(400).json({ error: 'Invalid GitHub URL' });
    const [, owner, repo] = match;

    // Fetch repo info from GitHub API (public, no auth needed)
    let stars = 0, loc = 0, techScore = 0;
    try {
      const repoData = await axios.get(`https://api.github.com/repos/${owner}/${repo}`);
      stars = repoData.data.stargazers_count;
      const langData = await axios.get(`https://api.github.com/repos/${owner}/${repo}/languages`);
      const langs = Object.keys(langData.data);
      loc = Math.min(100, Object.values(langData.data).reduce((a, b) => a + b, 0) / 500);

      // Get challenge tech stack for matching
      const ch = await db.select().from(challenges).where(eq(challenges.id, parseInt(challengeId))).limit(1);
      const challengeTech = ch[0]?.techStack || [];
      const matchedTech = langs.filter(l => challengeTech.map(t => t.toLowerCase()).includes(l.toLowerCase()));
      techScore = challengeTech.length > 0 ? (matchedTech.length / challengeTech.length) * 100 : 50;
    } catch (_) { /* public info unavailable */ }

    const starsScore = Math.min(100, Math.log2(stars + 1) * 20);
    const finalScore = parseFloat(((starsScore * 0.2) + (loc * 0.3) + (techScore * 0.5)).toFixed(2));

    // Insert submission
    const inserted = await db.insert(submissions).values({
      challengeId: parseInt(challengeId),
      userId: userId ? parseInt(userId) : null,
      userName: userName || 'Anonymous',
      githubLink,
      score: finalScore,
      starsScore: parseFloat(starsScore.toFixed(2)),
      locScore: parseFloat(loc.toFixed(2)),
      techScore: parseFloat(techScore.toFixed(2)),
    }).returning();

    // Recalculate ranks for this challenge
    const allSubs = await db.select().from(submissions)
      .where(eq(submissions.challengeId, parseInt(challengeId)))
      .orderBy(desc(submissions.score));

    for (let i = 0; i < allSubs.length; i++) {
      const percentile = parseFloat((((allSubs.length - i - 1) / allSubs.length) * 100).toFixed(1));
      await db.update(submissions).set({ rank: i + 1, percentile }).where(eq(submissions.id, allSubs[i].id));
    }

    // Get updated submission with rank
    const updated = await db.select().from(submissions).where(eq(submissions.id, inserted[0].id)).limit(1);
    res.json(updated[0]);
  } catch (err) {
    console.error('Submit error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/challenges/leaderboard/:challengeId
router.get('/leaderboard/:challengeId', async (req, res) => {
  try {
    const board = await db.select().from(submissions)
      .where(eq(submissions.challengeId, parseInt(req.params.challengeId)))
      .orderBy(asc(submissions.rank));
    res.json(board);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
