import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';

const FeatureIcon = ({ type }) => {
  const base = { width: 28, height: 28 };
  const icons = {
    analyzer: (
      <svg {...base} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
        <path d="M11 8v6M8 11h6" />
      </svg>
    ),
    jobs: (
      <svg {...base} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="7" width="20" height="14" rx="2" />
        <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
        <line x1="12" y1="12" x2="12" y2="16" />
        <line x1="10" y1="14" x2="14" y2="14" />
      </svg>
    ),
    skillgap: (
      <svg {...base} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="20" x2="18" y2="10" />
        <line x1="12" y1="20" x2="12" y2="4" />
        <line x1="6" y1="20" x2="6" y2="14" />
        <path d="M3 20h18" />
      </svg>
    ),
    challenge: (
      <svg {...base} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    ),
  };
  return icons[type] || null;
};

const features = [
  {
    type: 'analyzer',
    label: 'ANALYZE',
    title: 'GitHub Skill Analyzer',
    desc: 'Analyze your repositories to calculate a credibility score based on tech stack, commit history, and code quality metrics.',
    link: '/analyzer',
    accent: 'var(--primary)',
  },
  {
    type: 'jobs',
    label: 'DISCOVER',
    title: 'Job Discovery',
    desc: 'Browse real job listings with auto-extracted skill requirements using natural language processing.',
    link: '/jobs',
    accent: 'var(--chart-2)',
  },
  {
    type: 'skillgap',
    label: 'GROW',
    title: 'Skill Gap Analysis',
    desc: 'Compare your current skills against job requirements and receive a personalized learning roadmap.',
    link: '/skillgap',
    accent: 'var(--green)',
  },
  {
    type: 'challenge',
    label: 'COMPETE',
    title: 'Challenges & Leaderboard',
    desc: 'Submit your GitHub projects to curated challenges and compete against peers on the leaderboard.',
    link: '/challenge',
    accent: 'var(--yellow)',
  },
];

const stats = [
  { value: '10K+', label: 'GitHub Profiles Analyzed' },
  { value: '50K+', label: 'Jobs Indexed' },
  { value: '200+', label: 'Skills Tracked' },
  { value: '98%', label: 'Accuracy Rate' },
];

export default function Home() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) setUser(JSON.parse(storedUser));
  }, []);

  return (
    <div>
      {/* ── Hero Section ─────────────────────────────────────────── */}
      <section style={{
        maxWidth: '1200px', margin: '0 auto',
        padding: '6rem 1.5rem 5rem',
        textAlign: 'center',
      }}>
        {/* Badge */}
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem' }}>
          <span className="badge badge-primary" style={{ fontSize: '0.72rem', padding: '0.3rem 0.75rem' }}>
            AI-Powered Platform
          </span>
        </div>

        <h1
          className="gradient-text animate-fade-in"
          style={{ fontSize: 'clamp(2.5rem, 6vw, 4rem)', fontWeight: 800, lineHeight: 1.1, letterSpacing: '-0.03em', marginBottom: '1.5rem' }}
        >
          Bridge the Gap Between<br />Your Skills and Your Career
        </h1>

        <p
          className="animate-fade-in"
          style={{
            fontSize: '1.15rem', color: 'var(--muted-foreground)',
            maxWidth: '560px', margin: '0 auto 2.5rem',
            lineHeight: 1.7, animationDelay: '0.1s', opacity: 0,
          }}
        >
          Analyze your GitHub profile, discover job opportunities, identify skill gaps, and compete on the leaderboard — all in one place.
        </p>

        <div className="animate-fade-in" style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap', animationDelay: '0.2s', opacity: 0 }}>
          {!user ? (
            <a href="/api/auth/github" className="btn-primary" style={{ fontSize: '0.95rem', padding: '0.75rem 1.75rem' }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
              </svg>
              Get Started with GitHub
            </a>
          ) : (
            <Link to="/analyzer" className="btn-primary" style={{ fontSize: '0.95rem', padding: '0.75rem 1.75rem' }}>
              Go to Analyzer
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
          )}
          <Link to="/jobs" className="btn-secondary" style={{ fontSize: '0.95rem', padding: '0.75rem 1.75rem' }}>
            Explore Jobs
          </Link>
        </div>
      </section>

      {/* ── Stats Bar ─────────────────────────────────────────────── */}
      <section style={{ borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', background: 'var(--secondary)' }}>
        <div style={{
          maxWidth: '1200px', margin: '0 auto',
          display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
          padding: '0 1.5rem',
        }}
          className="stats-grid">
          {stats.map((s, i) => (
            <div
              key={i}
              style={{
                padding: '1.75rem 1rem',
                textAlign: 'center',
                borderRight: i < stats.length - 1 ? '1px solid var(--border)' : 'none',
              }}
            >
              <div className="gradient-text" style={{ fontSize: '1.75rem', fontWeight: 800, letterSpacing: '-0.02em' }}>{s.value}</div>
              <div style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)', marginTop: '0.25rem' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features Grid ─────────────────────────────────────────── */}
      <section style={{ maxWidth: '1200px', margin: '0 auto', padding: '5rem 1.5rem' }}>
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <p style={{ fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--primary)', marginBottom: '0.75rem' }}>
            Everything You Need
          </p>
          <h2 style={{ fontSize: 'clamp(1.75rem, 4vw, 2.5rem)', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '0.75rem' }}>
            A Complete Career Intelligence Suite
          </h2>
          <p style={{ color: 'var(--muted-foreground)', fontSize: '1rem', maxWidth: '480px', margin: '0 auto', lineHeight: 1.7 }}>
            Four powerful tools working together to accelerate your career growth.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))', gap: '1.25rem' }}>
          {features.map((f, i) => (
            <Link
              key={i}
              to={f.link}
              className="card animate-fade-in"
              style={{
                textDecoration: 'none',
                animationDelay: `${i * 0.1}s`,
                opacity: 0,
                position: 'relative',
                overflow: 'hidden',
              }}
            >
              {/* Top accent line */}
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '3px', background: f.accent, borderRadius: 'var(--radius) var(--radius) 0 0' }} />

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem', marginTop: '0.5rem' }}>
                <div style={{
                  width: '44px', height: '44px',
                  borderRadius: '10px',
                  background: `color-mix(in oklch, ${f.accent} 12%, transparent)`,
                  border: `1px solid color-mix(in oklch, ${f.accent} 25%, transparent)`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: f.accent, flexShrink: 0,
                }}>
                  <FeatureIcon type={f.type} />
                </div>
                <span style={{ fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: f.accent }}>
                  {f.label}
                </span>
              </div>

              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '0.6rem', letterSpacing: '-0.01em' }}>{f.title}</h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--muted-foreground)', lineHeight: 1.65 }}>{f.desc}</p>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', marginTop: '1.25rem', color: f.accent, fontSize: '0.85rem', fontWeight: 600 }}>
                Explore
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ── How It Works ──────────────────────────────────────────── */}
      <section style={{ background: 'var(--secondary)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '5rem 1.5rem', textAlign: 'center' }}>
          <p style={{ fontSize: '0.78rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: 'var(--primary)', marginBottom: '0.75rem' }}>
            How It Works
          </p>
          <h2 style={{ fontSize: 'clamp(1.75rem, 4vw, 2.25rem)', fontWeight: 800, letterSpacing: '-0.02em', marginBottom: '3rem' }}>
            Three Simple Steps
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '2rem' }}>
            {[
              {
                step: '01',
                title: 'Connect GitHub',
                desc: 'Sign in with your GitHub account to let us analyze your repositories and commit history.',
                icon: (
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                  </svg>
                ),
              },
              {
                step: '02',
                title: 'Get Your Score',
                desc: 'Receive a skill credibility score and a breakdown of your technical strengths across languages and frameworks.',
                icon: (
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                ),
              },
              {
                step: '03',
                title: 'Close the Gap',
                desc: 'Match against real job postings, see exactly what skills are missing, and follow a curated roadmap to land your role.',
                icon: (
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                  </svg>
                ),
              },
            ].map((step, i) => (
              <div key={i} className="card" style={{ textAlign: 'center', padding: '2rem 1.5rem' }}>
                <div style={{
                  width: '56px', height: '56px', borderRadius: '14px',
                  background: 'color-mix(in oklch, var(--primary) 12%, transparent)',
                  border: '1px solid color-mix(in oklch, var(--primary) 25%, transparent)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: 'var(--primary)', margin: '0 auto 1.25rem',
                }}>
                  {step.icon}
                </div>
                <div style={{ fontSize: '0.68rem', fontWeight: 700, color: 'var(--primary)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                  Step {step.step}
                </div>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: '0.6rem' }}>{step.title}</h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--muted-foreground)', lineHeight: 1.65 }}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <style>{`
        @media (max-width: 640px) {
          .stats-grid { grid-template-columns: 1fr 1fr !important; }
          .stats-grid > div { border-right: none !important; border-bottom: 1px solid var(--border); }
        }
      `}</style>
    </div>
  );
}
