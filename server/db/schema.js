const { pgTable, serial, text, integer, real, jsonb, timestamp, boolean } = require('drizzle-orm/pg-core');

const users = pgTable('users', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  githubUsername: text('github_username'),
  githubAccessToken: text('github_access_token'),
  avatarUrl: text('avatar_url'),
  skills: jsonb('skills').default([]),
  createdAt: timestamp('created_at').defaultNow(),
});

const githubRepos = pgTable('github_repos', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id),
  repoName: text('repo_name').notNull(),
  repoFullName: text('repo_full_name').notNull(),
  languages: jsonb('languages').default({}),
  loc: integer('loc').default(0),
  stars: integer('stars').default(0),
  forks: integer('forks').default(0),
  score: real('score').default(0),
  techStack: jsonb('tech_stack').default([]),
  complexity: text('complexity').default('Low'),
  readmeKeywords: jsonb('readme_keywords').default([]),
  commitFrequency: real('commit_frequency').default(0),
  analyzedAt: timestamp('analyzed_at').defaultNow(),
});

const jobs = pgTable('jobs', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  company: text('company').notNull(),
  location: text('location'),
  requiredSkills: jsonb('required_skills').default([]),
  preferredSkills: jsonb('preferred_skills').default([]),
  experienceLevel: text('experience_level'),
  description: text('description'),
  sourceUrl: text('source_url'),
  scrapedAt: timestamp('scraped_at').defaultNow(),
});

const challenges = pgTable('challenges', {
  id: serial('id').primaryKey(),
  jobId: integer('job_id').references(() => jobs.id),
  title: text('title').notNull(),
  description: text('description'),
  techStack: jsonb('tech_stack').default([]),
  createdAt: timestamp('created_at').defaultNow(),
});

const submissions = pgTable('submissions', {
  id: serial('id').primaryKey(),
  challengeId: integer('challenge_id').references(() => challenges.id),
  userId: integer('user_id').references(() => users.id),
  userName: text('user_name'),
  githubLink: text('github_link').notNull(),
  score: real('score').default(0),
  starsScore: real('stars_score').default(0),
  locScore: real('loc_score').default(0),
  techScore: real('tech_score').default(0),
  rank: integer('rank'),
  percentile: real('percentile'),
  submittedAt: timestamp('submitted_at').defaultNow(),
});

const skillGaps = pgTable('skill_gaps', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id),
  jobId: integer('job_id').references(() => jobs.id),
  matchScore: real('match_score').default(0),
  matchedSkills: jsonb('matched_skills').default([]),
  missingSkills: jsonb('missing_skills').default([]),
  roadmap: jsonb('roadmap').default([]),
  estimatedWeeks: integer('estimated_weeks').default(0),
  createdAt: timestamp('created_at').defaultNow(),
});

module.exports = { users, githubRepos, jobs, challenges, submissions, skillGaps };
