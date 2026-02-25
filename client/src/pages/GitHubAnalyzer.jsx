import { useState, useEffect } from 'react';
import ScoreGauge from '../components/ScoreGauge';
import SkillTag from '../components/SkillTag';

const API_BASE = '/api';

export default function GitHubAnalyzer() {
  const [repos, setRepos] = useState([]);
  const [selectedRepo, setSelectedRepo] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState('');
  const [history, setHistory] = useState([]);

  const userId = localStorage.getItem('userId');

  useEffect(() => {
    if (userId) {
      fetchRepos();
      fetchHistory();
    }
  }, [userId]);

  const fetchRepos = async () => {
    setFetching(true);
    try {
      const res = await fetch(`${API_BASE}/github/repos/${userId}`);
      const data = await res.json();
      if (Array.isArray(data)) setRepos(data);
    } catch (err) {
      console.error('Error fetching repos:', err);
    }
    setFetching(false);
  };

  const fetchHistory = async () => {
    try {
      const res = await fetch(`${API_BASE}/github/history/${userId}`);
      const data = await res.json();
      if (Array.isArray(data)) setHistory(data);
    } catch (err) {
      console.error('Error fetching history:', err);
    }
  };

  const analyzeRepo = async () => {
    if (!selectedRepo) return;
    setLoading(true);
    setError('');
    setAnalysis(null);

    try {
      const res = await fetch(`${API_BASE}/github/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, repoFullName: selectedRepo }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setAnalysis(data);
      fetchHistory();
    } catch (err) {
      setError(err.message || 'Analysis failed');
    }
    setLoading(false);
  };

  if (!userId) {
    return (
      <div style={{ maxWidth: '600px', margin: '0 auto', padding: '3rem 1.5rem', textAlign: 'center' }}>
        <div className="card">
          <span style={{ fontSize: '3rem', display: 'block', marginBottom: '1rem' }}>🔍</span>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '0.5rem' }}>Connect GitHub First</h2>
          <p style={{ color: 'hsl(var(--muted-foreground))', marginBottom: '1.5rem' }}>
            Please connect your GitHub account to analyze your repositories.
          </p>
          <a href="/api/auth/github" className="btn-primary">Connect GitHub</a>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1000px', margin: '0 auto', padding: '2rem 1.5rem' }}>
      <h1 className="section-title">GitHub Analyzer</h1>
      <p className="section-subtitle">Analyze your repositories to calculate skill credibility scores</p>

      {/* Repo Selector */}
      <div className="card animate-fade-in" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ fontWeight: 600, marginBottom: '1rem' }}>Select Repository</h3>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <select
            className="input"
            style={{ flex: '1', minWidth: '250px' }}
            value={selectedRepo}
            onChange={(e) => setSelectedRepo(e.target.value)}
            disabled={fetching}
          >
            <option value="">
              {fetching ? 'Loading repositories...' : 'Select a repository'}
            </option>
            {repos.map((repo) => (
              <option key={repo.id} value={repo.fullName}>
                {repo.name} {repo.language ? `(${repo.language})` : ''} ⭐ {repo.stars}
              </option>
            ))}
          </select>
          <button
            className="btn-primary"
            onClick={analyzeRepo}
            disabled={!selectedRepo || loading}
          >
            {loading ? (
              <>
                <span className="spinner" style={{ width: '16px', height: '16px' }}></span>
                Analyzing...
              </>
            ) : (
              'Analyze'
            )}
          </button>
        </div>
        {error && <p style={{ color: 'var(--red)', marginTop: '0.5rem', fontSize: '0.9rem' }}>{error}</p>}
      </div>

      {/* Analysis Result */}
      {analysis && (
        <div className="animate-fade-in">
          <div
            className="card glow-violet"
            style={{
              display: 'grid',
              gridTemplateColumns: 'auto 1fr',
              gap: '2rem',
              alignItems: 'center',
              marginBottom: '1.5rem',
            }}
          >
            {/* Score */}
            <ScoreGauge score={analysis.score} size={180} label="Credibility" />

            {/* Details */}
            <div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.25rem' }}>
                {analysis.repo_full_name}
              </h2>
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                <span className={`badge badge-${getComplexityBadge(analysis.complexity)}`}>
                  {analysis.complexity} Complexity
                </span>
                <span className="badge badge-violet">⭐ {analysis.stars}</span>
                <span className="badge badge-cyan">🍴 {analysis.forks}</span>
              </div>

              {/* Metrics */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem' }}>
                <MetricItem label="Lines of Code" value={analysis.loc.toLocaleString()} />
                <MetricItem label="Commits/Week" value={analysis.commit_frequency} />
                <MetricItem label="Languages" value={Object.keys(analysis.languages).length} />
                <MetricItem label="Tech Found" value={analysis.tech_stack.length} />
              </div>
            </div>
          </div>

          {/* Score Breakdown */}
          <div className="card animate-fade-in delay-1" style={{ marginBottom: '1.5rem', opacity: 0 }}>
            <h3 style={{ fontWeight: 600, marginBottom: '1rem' }}>Score Breakdown</h3>
            <div style={{ display: 'grid', gap: '0.75rem' }}>
              {analysis.breakdown &&
                Object.entries(analysis.breakdown).map(([key, val]) => (
                  <div key={key}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                      <span style={{ fontSize: '0.9rem', textTransform: 'capitalize' }}>
                        {key.replace(/_/g, ' ')}
                      </span>
                      <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>{val}/25</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${(val / 25) * 100}%` }}></div>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          {/* Languages & Tech Stack */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            <div className="card animate-fade-in delay-2" style={{ opacity: 0 }}>
              <h3 style={{ fontWeight: 600, marginBottom: '1rem' }}>Languages</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {Object.entries(analysis.languages).map(([lang, pct]) => (
                  <div key={lang}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                      <span style={{ fontSize: '0.9rem' }}>{lang}</span>
                      <span style={{ fontSize: '0.85rem', color: 'hsl(var(--muted-foreground))' }}>{pct}%</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${pct}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="card animate-fade-in delay-3" style={{ opacity: 0 }}>
              <h3 style={{ fontWeight: 600, marginBottom: '1rem' }}>Tech Stack Detected</h3>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {analysis.tech_stack.map((tech) => (
                  <SkillTag key={tech} skill={tech} variant="violet" />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* History */}
      {history.length > 0 && !analysis && (
        <div className="card animate-fade-in delay-1" style={{ opacity: 0 }}>
          <h3 style={{ fontWeight: 600, marginBottom: '1rem' }}>Previous Analyses</h3>
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            {history.slice(0, 5).map((h) => (
              <div
                key={h.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '0.75rem',
                  background: 'hsl(var(--secondary))',
                  borderRadius: 'var(--radius)',
                }}
              >
                <div>
                  <p style={{ fontWeight: 500 }}>{h.repoFullName}</p>
                  <p style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))' }}>
                    {new Date(h.analyzedAt).toLocaleDateString()}
                  </p>
                </div>
                <span
                  style={{
                    fontSize: '1.25rem',
                    fontWeight: 700,
                    color: h.score >= 70 ? 'var(--green)' : h.score >= 40 ? 'var(--yellow)' : 'var(--red)',
                  }}
                >
                  {h.score}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function MetricItem({ label, value }) {
  return (
    <div style={{ background: 'hsl(var(--secondary))', padding: '0.75rem', borderRadius: 'var(--radius)' }}>
      <p style={{ fontSize: '0.75rem', color: 'hsl(var(--muted-foreground))', marginBottom: '0.15rem' }}>{label}</p>
      <p style={{ fontSize: '1.1rem', fontWeight: 600 }}>{value}</p>
    </div>
  );
}

function getComplexityBadge(complexity) {
  if (complexity === 'High') return 'green';
  if (complexity === 'Medium') return 'yellow';
  return 'red';
}
