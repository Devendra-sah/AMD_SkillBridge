const express = require('express');
const router = express.Router();
const axios = require('axios');
const { db } = require('../db/index');
const { users, githubRepos } = require('../db/schema');
const { eq, and } = require('drizzle-orm');

// GET /api/github/repos/:userId - list all repos for a user
router.get('/repos/:userId', async (req, res) => {
  try {
    const user = await db.select().from(users).where(eq(users.id, parseInt(req.params.userId))).limit(1);
    if (!user.length) return res.status(404).json({ error: 'User not found' });

    const { githubUsername, githubAccessToken } = user[0];
    const headers = { Authorization: `Bearer ${githubAccessToken}` };

    const reposRes = await axios.get(
      `https://api.github.com/users/${githubUsername}/repos?sort=updated&per_page=30`,
      { headers }
    );

    const repos = reposRes.data.map((r) => ({
      id: r.id,
      name: r.name,
      fullName: r.full_name,
      description: r.description,
      stars: r.stargazers_count,
      forks: r.forks_count,
      language: r.language,
      url: r.html_url,
      updatedAt: r.updated_at,
    }));

    res.json(repos);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: err.message });
  }
});

// POST /api/github/analyze - deep analyze a repo via Python AI
router.post('/analyze', async (req, res) => {
  try {
    const { userId, repoFullName } = req.body;
    const user = await db.select().from(users).where(eq(users.id, parseInt(userId))).limit(1);
    if (!user.length) return res.status(404).json({ error: 'User not found' });

    const token = user[0].githubAccessToken;

    // Call Python AI service
    const aiRes = await axios.post(`${process.env.PYTHON_AI_URL}/analyze-repo`, {
      repo_full_name: repoFullName,
      token,
    });

    const analysis = aiRes.data;

    // Save or update analysis in DB
    const existing = await db.select().from(githubRepos)
      .where(and(eq(githubRepos.userId, parseInt(userId)), eq(githubRepos.repoFullName, repoFullName)))
      .limit(1);

    const repoName = repoFullName.split('/')[1];
    
    if (existing.length > 0) {
      await db.update(githubRepos).set({
        languages: analysis.languages,
        loc: analysis.loc,
        stars: analysis.stars,
        forks: analysis.forks,
        score: analysis.score,
        techStack: analysis.tech_stack,
        complexity: analysis.complexity,
        readmeKeywords: analysis.readme_keywords,
        commitFrequency: analysis.commit_frequency,
        analyzedAt: new Date(),
      }).where(eq(githubRepos.id, existing[0].id));
    } else {
      await db.insert(githubRepos).values({
        userId: parseInt(userId),
        repoName,
        repoFullName,
        languages: analysis.languages,
        loc: analysis.loc,
        stars: analysis.stars,
        forks: analysis.forks,
        score: analysis.score,
        techStack: analysis.tech_stack,
        complexity: analysis.complexity,
        readmeKeywords: analysis.readme_keywords,
        commitFrequency: analysis.commit_frequency,
      });
    }

    res.json(analysis);
  } catch (err) {
    console.error('GitHub analyze error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/github/history/:userId - get past analyses
router.get('/history/:userId', async (req, res) => {
  try {
    const history = await db.select().from(githubRepos)
      .where(eq(githubRepos.userId, parseInt(req.params.userId)));
    res.json(history);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
