const express = require('express');
const router = express.Router();
const axios = require('axios');
const { db } = require('../db/index');
const { users } = require('../db/schema');
const { eq } = require('drizzle-orm');

// Step 1: Redirect to GitHub OAuth
router.get('/github', (req, res) => {
  const { reauth } = req.query;
  
  const params = new URLSearchParams({
    client_id: process.env.GITHUB_CLIENT_ID,
    redirect_uri: process.env.GITHUB_CALLBACK_URL,
    scope: 'read:user user:email repo',
  });
  
  // Force re-authentication by adding login hint
  // This prompts GitHub to show the login form instead of auto-authenticating
  if (reauth === 'true') {
    params.append('prompt', 'consent');
    params.append('allow_signup', 'true');
  }
  
  res.redirect(`https://github.com/login/oauth/authorize?${params}`);
});

// Route to switch GitHub accounts - redirects to GitHub logout first
router.get('/github/switch', (req, res) => {
  // Redirect to GitHub logout, which then redirects back to our OAuth
  const callbackUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}`;
  // GitHub's logout will clear their session, then user clicks login again
  res.redirect(`https://github.com/logout?return_to=${encodeURIComponent(callbackUrl)}`);
});

// Step 2: GitHub OAuth Callback
router.get('/github/callback', async (req, res) => {
  const { code } = req.query;
  if (!code) return res.redirect(`${process.env.CLIENT_URL}?error=no_code`);

  try {
    // Exchange code for access token
    const tokenRes = await axios.post(
      'https://github.com/login/oauth/access_token',
      {
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
        redirect_uri: process.env.GITHUB_CALLBACK_URL,
      },
      { headers: { Accept: 'application/json' } }
    );

    const accessToken = tokenRes.data.access_token;
    if (!accessToken) return res.redirect(`${process.env.CLIENT_URL}?error=token_failed`);

    // Fetch GitHub user profile
    const userRes = await axios.get('https://api.github.com/user', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    const ghUser = userRes.data;

    // Fetch primary email if not public
    let email = ghUser.email;
    if (!email) {
      const emailsRes = await axios.get('https://api.github.com/user/emails', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const primary = emailsRes.data.find((e) => e.primary && e.verified);
      email = primary ? primary.email : `${ghUser.login}@github.com`;
    }

    // Upsert user in DB
    const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);

    let userId;
    if (existing.length > 0) {
      await db.update(users)
        .set({
          githubUsername: ghUser.login,
          githubAccessToken: accessToken,
          avatarUrl: ghUser.avatar_url,
          name: ghUser.name || ghUser.login,
        })
        .where(eq(users.id, existing[0].id));
      userId = existing[0].id;
    } else {
      const inserted = await db.insert(users).values({
        name: ghUser.name || ghUser.login,
        email,
        githubUsername: ghUser.login,
        githubAccessToken: accessToken,
        avatarUrl: ghUser.avatar_url,
        skills: [],
      }).returning({ id: users.id });
      userId = inserted[0].id;
    }

    // Redirect to frontend with userId
    res.redirect(`${process.env.CLIENT_URL}/profile?userId=${userId}&name=${encodeURIComponent(ghUser.name || ghUser.login)}&avatar=${encodeURIComponent(ghUser.avatar_url)}&username=${ghUser.login}`);
  } catch (err) {
    console.error('GitHub OAuth error:', err.message);
    res.redirect(`${process.env.CLIENT_URL}?error=auth_failed`);
  }
});

// Get user profile by ID
router.get('/user/:id', async (req, res) => {
  try {
    const user = await db.select().from(users).where(eq(users.id, parseInt(req.params.id))).limit(1);
    if (!user.length) return res.status(404).json({ error: 'User not found' });
    const { githubAccessToken, ...safeUser } = user[0];
    res.json(safeUser);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update user skills
router.put('/user/:id/skills', async (req, res) => {
  try {
    const { skills } = req.body;
    await db.update(users).set({ skills }).where(eq(users.id, parseInt(req.params.id)));
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
