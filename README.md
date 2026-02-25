# SkillBridge - AI-Powered Skill Intelligence Platform

A 4-module skill intelligence platform using the PERN stack (PostgreSQL/Neon + Express + React/Vite + Node.js), Drizzle ORM, and Python FastAPI AI microservice.

## 🚀 Features

- **GitHub Analyzer** - Analyze repositories to calculate skill credibility scores based on tech stack, commits, and code quality
- **Job Discovery** - Browse LinkedIn jobs with auto-extracted required and preferred skills using NLP
- **Skill Gap Analysis** - Compare your skills against job requirements and get personalized learning roadmaps
- **Coding Challenges** - Submit GitHub projects to challenges and compete on leaderboards

## 📋 Prerequisites

1. **Node.js** v18+
2. **Python** 3.9+
3. **Neon Database** - Free PostgreSQL at [neon.tech](https://neon.tech)
4. **GitHub OAuth App** - Create at [GitHub Developer Settings](https://github.com/settings/developers)

## ⚙️ Setup

### 1. Clone & Install Dependencies

```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install

# Install Python dependencies
cd ../python-ai
pip install -r requirements.txt
```

### 2. Configure Environment

```bash
# Copy example env file
cp .env.example .env
```

Edit `.env` with your credentials:

```env
# Get from https://neon.tech
DATABASE_URL='postgresql://...'

# Create OAuth App at https://github.com/settings/developers
# Homepage URL: http://localhost:5173
# Callback URL: http://localhost:3001/api/auth/github/callback
GITHUB_CLIENT_ID='your_client_id'
GITHUB_CLIENT_SECRET='your_client_secret'
```

### 3. Initialize Database

```bash
cd server

# Push schema to Neon
npm run db:push

# Seed sample challenges
npm run seed
```

### 4. Start All Services

**Terminal 1 - Python AI Service:**
```bash
cd python-ai
python -m uvicorn main:app --reload --port 8000
```

**Terminal 2 - Express Backend:**
```bash
cd server
npm run dev
```

**Terminal 3 - React Frontend:**
```bash
cd client
npm run dev
```

### 5. Open Browser

Navigate to [http://localhost:5173](http://localhost:5173)

## 🔄 Demo Flow

1. **Home** → Click "Connect GitHub" → Authorize OAuth
2. **Profile** → Add your skills (e.g., React, Python, AWS)
3. **GitHub Analyzer** → Select a repo → View analysis report & score
4. **Jobs** → Click "Fetch New Jobs" → Browse LinkedIn jobs with extracted skills
5. **Skill Gap** → Select a job → See match%, missing skills, and learning roadmap
6. **Challenge** → Submit a GitHub repo link → Get score breakdown
7. **Leaderboard** → View ranked submissions

## 📁 Project Structure

```
├── client/                 # React + Vite frontend
│   ├── src/
│   │   ├── components/     # Navbar, ScoreGauge, SkillTag, etc.
│   │   ├── pages/          # Home, Profile, GitHubAnalyzer, Jobs, SkillGap, Challenge, Leaderboard
│   │   └── main.jsx
│   └── vite.config.js
│
├── server/                 # Express + Node.js backend
│   ├── db/
│   │   ├── schema.js       # Drizzle schema (users, repos, jobs, etc.)
│   │   └── index.js        # Neon DB connection
│   ├── routes/
│   │   ├── auth.js         # GitHub OAuth flow
│   │   ├── github.js       # Repo analysis
│   │   ├── jobs.js         # Job scraping
│   │   ├── skillgap.js     # Skill gap analysis
│   │   └── challenges.js   # Challenges & leaderboard
│   └── index.js
│
├── python-ai/              # FastAPI AI microservice
│   ├── main.py             # FastAPI app & endpoints
│   ├── analyzer.py         # GitHub repo analysis & scoring
│   ├── nlp_extractor.py    # Skill extraction from job descriptions
│   ├── skill_gap.py        # Gap analysis & roadmap generation
│   └── scraper.py          # LinkedIn job scraping with JobSpy
│
├── .env                    # Environment variables (create from .env.example)
└── .env.example            # Example environment template
```

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19, Vite, Tailwind CSS, React Router |
| Backend | Node.js, Express 5, Drizzle ORM |
| Database | PostgreSQL (Neon serverless) |
| AI Service | Python, FastAPI, JobSpy, Regex NLP |
| Auth | GitHub OAuth 2.0 |

## 📊 API Endpoints

### Auth
- `GET /api/auth/github` - Start OAuth flow
- `GET /api/auth/github/callback` - OAuth callback
- `GET /api/auth/user/:id` - Get user profile
- `PUT /api/auth/user/:id/skills` - Update user skills

### GitHub Analyzer
- `GET /api/github/repos/:userId` - List user repos
- `POST /api/github/analyze` - Analyze a repo
- `GET /api/github/history/:userId` - Get analysis history

### Jobs
- `GET /api/jobs` - List all jobs
- `GET /api/jobs/:id` - Get single job
- `POST /api/jobs/scrape` - Trigger LinkedIn scraper

### Skill Gap
- `POST /api/skillgap` - Analyze skill gap for user vs job
- `GET /api/skillgap/:userId` - Get latest gap analysis

### Challenges
- `GET /api/challenges` - List challenges
- `GET /api/challenges/:id` - Get challenge details
- `POST /api/challenges/submit` - Submit repo to challenge
- `GET /api/challenges/leaderboard/:challengeId` - Get leaderboard

## 📝 Notes

- **LinkedIn Scraping**: Uses JobSpy library. LinkedIn may occasionally block requests; fallback data is used when blocked.
- **No JWT**: For prototype simplicity, userId is stored in localStorage after OAuth.
- **Score Formula**: `score = (lang_diversity×20 + commit_frequency×25 + stars_log×15 + readme_keywords×20 + loc_score×20)` capped at 100.

## 📄 License

MIT
