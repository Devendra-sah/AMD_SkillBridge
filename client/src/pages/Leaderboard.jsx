import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';

const API_BASE = '/api';

export default function Leaderboard() {
  const [searchParams] = useSearchParams();
  const [challenges, setChallenges] = useState([]);
  const [selectedChallengeId, setSelectedChallengeId] = useState(searchParams.get('challengeId') || '');
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchChallenges();
  }, []);

  useEffect(() => {
    if (selectedChallengeId) {
      fetchLeaderboard(selectedChallengeId);
    }
  }, [selectedChallengeId]);

  useEffect(() => {
    const id = searchParams.get('challengeId');
    if (id) setSelectedChallengeId(id);
  }, [searchParams]);

  const fetchChallenges = async () => {
    try {
      const res = await fetch(`${API_BASE}/challenges`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setChallenges(data);
        if (!selectedChallengeId && data.length > 0) {
          setSelectedChallengeId(String(data[0].id));
        }
      }
    } catch (err) {
      console.error('Error fetching challenges:', err);
    }
    setLoading(false);
  };

  const fetchLeaderboard = async (challengeId) => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/challenges/leaderboard/${challengeId}`);
      const data = await res.json();
      if (Array.isArray(data)) setLeaderboard(data);
    } catch (err) {
      console.error('Error fetching leaderboard:', err);
    }
    setLoading(false);
  };

  const selectedChallenge = challenges.find((c) => c.id === parseInt(selectedChallengeId));

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '2rem 1.5rem' }}>
      <h1 className="section-title">Leaderboard</h1>
      <p className="section-subtitle">See how you rank against other participants</p>

      {/* Challenge Selector */}
      <div className="card animate-fade-in" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ fontWeight: 600, marginBottom: '0.75rem' }}>Select Challenge</h3>
        <select
          className="input"
          value={selectedChallengeId}
          onChange={(e) => setSelectedChallengeId(e.target.value)}
        >
          <option value="">Select a challenge...</option>
          {challenges.map((ch) => (
            <option key={ch.id} value={ch.id}>
              {ch.title}
            </option>
          ))}
        </select>
      </div>

      {/* Challenge Info */}
      {selectedChallenge && (
        <div className="card animate-fade-in" style={{ marginBottom: '1.5rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.25rem' }}>
            🏆 {selectedChallenge.title}
          </h2>
          <p style={{ color: 'hsl(var(--muted-foreground))' }}>
            {leaderboard.length} submissions
          </p>
        </div>
      )}

      {/* Leaderboard Table */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <div className="spinner" style={{ margin: '0 auto 1rem' }}></div>
          <p style={{ color: 'hsl(var(--muted-foreground))' }}>Loading leaderboard...</p>
        </div>
      ) : leaderboard.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
          <span style={{ fontSize: '3rem', display: 'block', marginBottom: '1rem' }}>🥇</span>
          <h3 style={{ fontWeight: 600, marginBottom: '0.5rem' }}>No Submissions Yet</h3>
          <p style={{ color: 'hsl(var(--muted-foreground))', marginBottom: '1rem' }}>
            Be the first to submit to this challenge!
          </p>
          <a href="/challenge" className="btn-primary">Go to Challenge</a>
        </div>
      ) : (
        <div className="card animate-fade-in">
          {/* Header */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '60px 1fr 80px 80px 80px 80px',
              gap: '0.75rem',
              padding: '0.75rem 1rem',
              background: 'hsl(var(--secondary))',
              borderRadius: 'var(--radius)',
              marginBottom: '0.5rem',
              fontWeight: 600,
              fontSize: '0.85rem',
              color: 'hsl(var(--muted-foreground))',
            }}
          >
            <span>Rank</span>
            <span>Participant</span>
            <span style={{ textAlign: 'right' }}>Score</span>
            <span style={{ textAlign: 'right' }}>Stars</span>
            <span style={{ textAlign: 'right' }}>Code</span>
            <span style={{ textAlign: 'right' }}>Tech</span>
          </div>

          {/* Rows */}
          {leaderboard.map((entry, i) => (
            <div
              key={entry.id}
              className="animate-fade-in"
              style={{
                display: 'grid',
                gridTemplateColumns: '60px 1fr 80px 80px 80px 80px',
                gap: '0.75rem',
                padding: '0.85rem 1rem',
                alignItems: 'center',
                borderBottom: i < leaderboard.length - 1 ? '1px solid hsl(var(--border))' : 'none',
                animationDelay: `${i * 0.05}s`,
                opacity: 0,
              }}
            >
              {/* Rank */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span
                  style={{
                    fontSize: '1.1rem',
                    fontWeight: 700,
                    color: getRankColor(entry.rank),
                  }}
                >
                  {getRankIcon(entry.rank)}
                </span>
                <span style={{ fontWeight: 600, color: getRankColor(entry.rank) }}>
                  #{entry.rank}
                </span>
              </div>

              {/* Name & Link */}
              <div>
                <p style={{ fontWeight: 500, marginBottom: '0.15rem' }}>{entry.userName}</p>
                <a
                  href={entry.githubLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    fontSize: '0.8rem',
                    color: 'var(--violet-light)',
                    textDecoration: 'none',
                  }}
                >
                  View Repo →
                </a>
              </div>

              {/* Scores */}
              <div style={{ textAlign: 'right' }}>
                <span
                  style={{
                    fontWeight: 700,
                    fontSize: '1.05rem',
                    color: getScoreColor(entry.score),
                  }}
                >
                  {entry.score?.toFixed(1)}
                </span>
                <span className="badge badge-violet" style={{ marginLeft: '0.35rem', fontSize: '0.65rem' }}>
                  {entry.percentile?.toFixed(0)}%
                </span>
              </div>
              <div style={{ textAlign: 'right', color: 'hsl(var(--muted-foreground))', fontSize: '0.9rem' }}>
                {entry.starsScore?.toFixed(1)}
              </div>
              <div style={{ textAlign: 'right', color: 'hsl(var(--muted-foreground))', fontSize: '0.9rem' }}>
                {entry.locScore?.toFixed(1)}
              </div>
              <div style={{ textAlign: 'right', color: 'hsl(var(--muted-foreground))', fontSize: '0.9rem' }}>
                {entry.techScore?.toFixed(1)}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function getRankColor(rank) {
  if (rank === 1) return '#ffd700';
  if (rank === 2) return '#c0c0c0';
  if (rank === 3) return '#cd7f32';
  return 'hsl(var(--foreground))';
}

function getRankIcon(rank) {
  if (rank === 1) return '🥇';
  if (rank === 2) return '🥈';
  if (rank === 3) return '🥉';
  return '';
}

function getScoreColor(score) {
  if (score >= 70) return 'var(--green)';
  if (score >= 40) return 'var(--yellow)';
  return 'var(--red)';
}
