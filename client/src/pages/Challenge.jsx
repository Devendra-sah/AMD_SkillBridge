import { useState, useEffect } from 'react';
import ScoreGauge from '../components/ScoreGauge';
import SkillTag from '../components/SkillTag';

const API_BASE = '/api';

export default function Challenge() {
  const [challenges, setChallenges] = useState([]);
  const [selectedChallenge, setSelectedChallenge] = useState(null);
  const [githubLink, setGithubLink] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const userId = localStorage.getItem('userId');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    fetchChallenges();
  }, []);

  const fetchChallenges = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/challenges`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setChallenges(data);
        if (data.length > 0) setSelectedChallenge(data[0]);
      }
    } catch (err) {
      console.error('Error fetching challenges:', err);
    }
    setLoading(false);
  };

  const submitChallenge = async () => {
    if (!selectedChallenge || !githubLink) return;
    setSubmitting(true);
    setError('');
    setResult(null);

    try {
      const res = await fetch(`${API_BASE}/challenges/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          challengeId: selectedChallenge.id,
          userId,
          userName: user.name || user.githubUsername || 'Anonymous',
          githubLink,
        }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResult(data);
      setGithubLink('');
    } catch (err) {
      setError(err.message || 'Submission failed');
    }
    setSubmitting(false);
  };

  if (loading) {
    return (
      <div style={{ maxWidth: '600px', margin: '0 auto', padding: '3rem 1.5rem', textAlign: 'center' }}>
        <div className="spinner" style={{ margin: '0 auto 1rem' }}></div>
        <p style={{ color: 'hsl(var(--muted-foreground))' }}>Loading challenges...</p>
      </div>
    );
  }

  if (challenges.length === 0) {
    return (
      <div style={{ maxWidth: '600px', margin: '0 auto', padding: '3rem 1.5rem', textAlign: 'center' }}>
        <div className="card">
          <span style={{ fontSize: '3rem', display: 'block', marginBottom: '1rem' }}>🏆</span>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '0.5rem' }}>No Active Challenges</h2>
          <p style={{ color: 'hsl(var(--muted-foreground))' }}>
            Check back later for new coding challenges!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '2rem 1.5rem' }}>
      <h1 className="section-title">Coding Challenges</h1>
      <p className="section-subtitle">Submit your GitHub projects and compete on the leaderboard</p>

      {/* Challenge Selector */}
      <div className="card animate-fade-in" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ fontWeight: 600, marginBottom: '1rem' }}>Select Challenge</h3>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          {challenges.map((ch) => (
            <button
              key={ch.id}
              className={`btn-${selectedChallenge?.id === ch.id ? 'primary' : 'secondary'}`}
              onClick={() => {
                setSelectedChallenge(ch);
                setResult(null);
              }}
            >
              🏆 {ch.title}
            </button>
          ))}
        </div>
      </div>

      {/* Challenge Details */}
      {selectedChallenge && (
        <div className="card animate-fade-in delay-1 glow-violet" style={{ marginBottom: '1.5rem', opacity: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
            <div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.25rem' }}>
                {selectedChallenge.title}
              </h2>
              <p style={{ color: 'hsl(var(--muted-foreground))' }}>
                {selectedChallenge.description || 'Build something amazing and submit your GitHub repo!'}
              </p>
            </div>
            <a
              href={`/leaderboard?challengeId=${selectedChallenge.id}`}
              className="btn-secondary"
              style={{ fontSize: '0.85rem' }}
            >
              🥇 Leaderboard
            </a>
          </div>

          {/* Tech Stack */}
          {selectedChallenge.techStack?.length > 0 && (
            <div style={{ marginBottom: '1.5rem' }}>
              <p style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))', marginBottom: '0.35rem' }}>
                Expected Tech Stack
              </p>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {selectedChallenge.techStack.map((tech, i) => (
                  <SkillTag key={i} skill={tech} variant="violet" />
                ))}
              </div>
            </div>
          )}

          {/* Scoring Info */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '1rem',
              background: 'hsl(var(--secondary))',
              padding: '1rem',
              borderRadius: 'var(--radius)',
              marginBottom: '1.5rem',
            }}
          >
            <div style={{ textAlign: 'center' }}>
              <p style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--violet-light)' }}>20%</p>
              <p style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))' }}>Stars Score</p>
            </div>
            <div style={{ textAlign: 'center' }}>
              <p style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--cyan)' }}>30%</p>
              <p style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))' }}>Code Size</p>
            </div>
            <div style={{ textAlign: 'center' }}>
              <p style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--green)' }}>50%</p>
              <p style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))' }}>Tech Match</p>
            </div>
          </div>

          {/* Submit Form */}
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <input
              type="text"
              className="input"
              placeholder="https://github.com/username/repo"
              value={githubLink}
              onChange={(e) => setGithubLink(e.target.value)}
              style={{ flex: 1 }}
            />
            <button
              className="btn-primary"
              onClick={submitChallenge}
              disabled={!githubLink || submitting}
            >
              {submitting ? (
                <>
                  <span className="spinner" style={{ width: '14px', height: '14px' }}></span>
                  Submitting...
                </>
              ) : (
                '🚀 Submit'
              )}
            </button>
          </div>
          {error && <p style={{ color: 'var(--red)', marginTop: '0.5rem', fontSize: '0.9rem' }}>{error}</p>}
        </div>
      )}

      {/* Submission Result */}
      {result && (
        <div className="card animate-fade-in glow-violet" style={{ marginTop: '1.5rem' }}>
          <h3 style={{ fontWeight: 600, marginBottom: '1rem', textAlign: 'center' }}>🎉 Submission Result</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '2rem', alignItems: 'center' }}>
            <ScoreGauge score={result.score} size={150} label="Score" />
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                <span
                  style={{
                    fontSize: '2rem',
                    fontWeight: 800,
                    color: getRankColor(result.rank),
                  }}
                >
                  #{result.rank}
                </span>
                <span className="badge badge-violet" style={{ fontSize: '0.85rem' }}>
                  Top {result.percentile?.toFixed(0) || 0}%
                </span>
              </div>

              {/* Score Breakdown */}
              <div style={{ display: 'grid', gap: '0.5rem' }}>
                <ScoreRow label="Stars Score" value={result.starsScore} max={20} color="violet" />
                <ScoreRow label="Code Size" value={result.locScore} max={30} color="cyan" />
                <ScoreRow label="Tech Match" value={result.techScore} max={50} color="green" />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ScoreRow({ label, value, max, color }) {
  const pct = (value / max) * 100;
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.2rem' }}>
        <span style={{ fontSize: '0.85rem' }}>{label}</span>
        <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>{value?.toFixed(1)}/{max}</span>
      </div>
      <div className="progress-bar">
        <div
          className="progress-fill"
          style={{
            width: `${pct}%`,
            background: color === 'violet' ? 'var(--violet)' : color === 'cyan' ? 'var(--cyan)' : 'var(--green)',
          }}
        ></div>
      </div>
    </div>
  );
}

function getRankColor(rank) {
  if (rank === 1) return '#ffd700';
  if (rank === 2) return '#c0c0c0';
  if (rank === 3) return '#cd7f32';
  return 'var(--violet-light)';
}
