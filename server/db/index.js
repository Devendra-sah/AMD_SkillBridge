const { neon } = require('@neondatabase/serverless');
const { drizzle } = require('drizzle-orm/neon-http');
require('dotenv').config({ path: '../.env' });

const sql = neon(process.env.DATABASE_URL);
const db = drizzle(sql);

module.exports = { db };
