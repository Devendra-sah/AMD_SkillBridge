/**
 * Seed script for challenges
 * Run: node seed.js
 */
require('dotenv').config({ path: '../.env' });
const { neon } = require('@neondatabase/serverless');

const sql = neon(process.env.DATABASE_URL);

const challenges = [
  {
    title: 'Full Stack Web App',
    description: 'Build a full-stack web application with user authentication, CRUD operations, and a modern UI. Use any technologies from the tech stack.',
    tech_stack: ['React', 'Node.js', 'PostgreSQL', 'Express', 'TypeScript'],
  },
  {
    title: 'AI-Powered Tool',
    description: 'Create an application that leverages AI/ML for solving a real-world problem. Can be a chatbot, recommendation system, or data analysis tool.',
    tech_stack: ['Python', 'Machine Learning', 'FastAPI', 'React', 'TensorFlow'],
  },
  {
    title: 'DevOps Pipeline',
    description: 'Set up a complete CI/CD pipeline with containerization, automated testing, and deployment. Include monitoring and logging.',
    tech_stack: ['Docker', 'Kubernetes', 'GitHub Actions', 'AWS', 'Terraform'],
  },
  {
    title: 'Mobile App',
    description: 'Build a cross-platform mobile application with offline support, push notifications, and smooth animations.',
    tech_stack: ['React Native', 'TypeScript', 'Firebase', 'Redux', 'Expo'],
  },
  {
    title: 'API Microservices',
    description: 'Design and implement a microservices architecture with multiple services communicating via REST/gRPC. Include API gateway and service discovery.',
    tech_stack: ['Node.js', 'Go', 'Docker', 'Redis', 'PostgreSQL', 'Microservices'],
  },
];

async function seed() {
  console.log('🌱 Seeding challenges...\n');
  
  for (const ch of challenges) {
    try {
      await sql`
        INSERT INTO challenges (title, description, tech_stack)
        VALUES (${ch.title}, ${ch.description}, ${JSON.stringify(ch.tech_stack)}::jsonb)
        ON CONFLICT DO NOTHING
      `;
      console.log(`✓ Added: ${ch.title}`);
    } catch (err) {
      console.error(`✗ Failed: ${ch.title} - ${err.message}`);
    }
  }

  console.log('\n✅ Seeding complete!');
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
