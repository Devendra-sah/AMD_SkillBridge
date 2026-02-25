import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import ScoreGauge from '../components/ScoreGauge';
import SkillTag from '../components/SkillTag';
import RoadmapTimeline from '../components/RoadmapTimeline';

const API_BASE = '/api';

export default function SkillGap() {
  const [searchParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState(searchParams.get('jobId') || '');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [userSkills, setUserSkills] = useState([]);

  const userId = localStorage.getItem('userId');

  useEffect(() => {
    fetchJobs();
    loadUserSkills();
  }, []);

  useEffect(() => {
    const jobId = searchParams.get('jobId');
    if (jobId) {
      setSelectedJobId(jobId);
    }
  }, [searchParams]);

  const fetchJobs = async () => {
    try {
      const res = await fetch(`${API_BASE}/jobs`);
      const data = await res.json();
      if (Array.isArray(data)) setJobs(data);
    } catch (err) {
      console.error('Error fetching jobs:', err);
    }
  };

  const loadUserSkills = () => {
    try {
      const stored = localStorage.getItem('user');
      if (stored) {
        const user = JSON.parse(stored);
        setUserSkills(user.skills || []);
      }
    } catch (err) {
      console.error('Error loading user skills:', err);
    }
  };

  const analyzeGap = async () => {
    if (!selectedJobId || !userId) return;
    setLoading(true);
    setError('');
    setResult(null);

    try {
      const res = await fetch(`${API_BASE}/skillgap`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, jobId: selectedJobId }),
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error);
      setResult(data);
    } catch (err) {
      setError(err.message || 'Analysis failed');
    }
    setLoading(false);
  };

  const selectedJob = jobs.find((j) => j.id === parseInt(selectedJobId));

  if (!userId) {
    return (
      <div style={{ maxWidth: '600px', margin: '0 auto', padding: '3rem 1.5rem', textAlign: 'center' }}>
        <div className="card">
          <span style={{ fontSize: '3rem', display: 'block', marginBottom: '1rem' }}>📊</span>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 600, marginBottom: '0.5rem' }}>Connect GitHub First</h2>
          <p style={{ color: 'hsl(var(--muted-foreground))', marginBottom: '1.5rem' }}>
            Please connect your GitHub and add your skills to analyze skill gaps.
          </p>
          <a href="/api/auth/github" className="btn-primary">Connect GitHub</a>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '2rem 1.5rem' }}>
      <h1 className="section-title">Skill Gap Analysis</h1>
      <p className="section-subtitle">Compare your skills against job requirements</p>

      {/* Your Skills Overview */}
      <div className="card animate-fade-in" style={{ marginBottom: '1.5rem' }}>
        <h3 style={{ fontWeight: 600, marginBottom: '0.75rem' }}>Your Skills ({userSkills.length})</h3>
        {userSkills.length === 0 ? (
          <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: '0.9rem' }}>
            No skills added yet. <a href="/profile" style={{ color: 'var(--violet-light)' }}>Add skills in your profile</a>.
          </p>
        ) : (
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            {userSkills.map((skill) => (
              <SkillTag key={skill} skill={skill} variant="green" />
            ))}
          </div>
        )}
      </div>

      {/* Job Selector */}
      <div className="card animate-fade-in delay-1" style={{ marginBottom: '1.5rem', opacity: 0 }}>
        <h3 style={{ fontWeight: 600, marginBottom: '0.75rem' }}>Select Job to Compare</h3>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <select
            className="input"
            style={{ flex: 1 }}
            value={selectedJobId}
            onChange={(e) => setSelectedJobId(e.target.value)}
          >
            <option value="">Select a job...</option>
            {jobs.map((job) => (
              <option key={job.id} value={job.id}>
                {job.title} at {job.company}
              </option>
            ))}
          </select>
          <button
            className="btn-primary"
            onClick={analyzeGap}
            disabled={!selectedJobId || loading || userSkills.length === 0}
          >
            {loading ? (
              <>
                <span className="spinner" style={{ width: '14px', height: '14px' }}></span>
                Analyzing...
              </>
            ) : (
              'Analyze'
            )}
          </button>
        </div>
        {error && <p style={{ color: 'var(--red)', marginTop: '0.5rem', fontSize: '0.9rem' }}>{error}</p>}
        {userSkills.length === 0 && (
          <p style={{ color: 'var(--yellow)', marginTop: '0.5rem', fontSize: '0.85rem' }}>
            ⚠️ Add skills in your profile first to perform gap analysis.
          </p>
        )}
      </div>

      {/* Selected Job Preview */}
      {selectedJob && !result && (
        <div className="card animate-fade-in" style={{ marginBottom: '1.5rem' }}>
          <h3 style={{ fontWeight: 600, marginBottom: '0.25rem' }}>{selectedJob.title}</h3>
          <p style={{ color: 'hsl(var(--muted-foreground))', marginBottom: '1rem' }}>
            {selectedJob.company} • {selectedJob.location}
          </p>
          <div style={{ marginBottom: '0.75rem' }}>
            <p style={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))', marginBottom: '0.35rem' }}>Required Skills</p>
            <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
              {selectedJob.requiredSkills?.map((skill, i) => (
                <SkillTag key={i} skill={skill} variant="violet" />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Analysis Results */}
      {result && (
        <div className="animate-fade-in">
          {/* Match Score Card */}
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
            <ScoreGauge score={result.match_score} size={180} label="Match" />
            <div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                {result.match_score >= 70
                  ? '🎉 Great Match!'
                  : result.match_score >= 40
                  ? '📈 Getting There'
                  : '🚀 Learning Opportunity'}
              </h2>
              <p style={{ color: 'hsl(var(--muted-foreground))', marginBottom: '1rem', fontSize: '0.95rem' }}>
                You match {result.matched_skills?.length || 0} of {(result.matched_skills?.length || 0) + (result.missing_skills?.length || 0)} required skills.
                {result.estimated_weeks > 0 && ` Estimated ${result.estimated_weeks} weeks to bridge the gap.`}
              </p>

              {/* Summary Stats */}
              <div style={{ display: 'flex', gap: '1rem' }}>
                <StatBox label="Matched" value={result.matched_skills?.length || 0} color="green" />
                <StatBox label="Missing" value={result.missing_skills?.length || 0} color="red" />
                <StatBox label="Preferred Missing" value={result.preferred_missing?.length || 0} color="yellow" />
              </div>
            </div>
          </div>

          {/* Skills Breakdown */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
            {/* Matched Skills */}
            <div className="card animate-fade-in delay-1" style={{ opacity: 0 }}>
              <h3 style={{ fontWeight: 600, marginBottom: '0.75rem', color: 'var(--green)' }}>
                ✓ Matched Skills ({result.matched_skills?.length || 0})
              </h3>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {result.matched_skills?.length > 0 ? (
                  result.matched_skills.map((skill, i) => (
                    <SkillTag key={i} skill={skill} variant="green" />
                  ))
                ) : (
                  <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: '0.9rem' }}>No matching skills found.</p>
                )}
              </div>
            </div>

            {/* Missing Skills */}
            <div className="card animate-fade-in delay-2" style={{ opacity: 0 }}>
              <h3 style={{ fontWeight: 600, marginBottom: '0.75rem', color: 'var(--red)' }}>
                ✗ Missing Skills ({result.missing_skills?.length || 0})
              </h3>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {result.missing_skills?.length > 0 ? (
                  result.missing_skills.map((skill, i) => (
                    <SkillTag key={i} skill={skill} variant="red" />
                  ))
                ) : (
                  <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: '0.9rem' }}>No missing required skills!</p>
                )}
              </div>
            </div>
          </div>

          {/* Learning Roadmap */}
          <div className="card animate-fade-in delay-3" style={{ opacity: 0 }}>
            <h3 style={{ fontWeight: 600, marginBottom: '0.5rem' }}>📚 Learning Roadmap</h3>
            <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
              Follow this personalized path to acquire the missing skills.
            </p>
            <RoadmapTimeline roadmap={result.roadmap} />
          </div>
        </div>
      )}
    </div>
  );
}

function StatBox({ label, value, color }) {
  const colorMap = {
    green: 'rgba(34,197,94,0.2)',
    red: 'rgba(239,68,68,0.2)',
    yellow: 'rgba(234,179,8,0.2)',
  };
  const textMap = {
    green: '#86efac',
    red: '#fca5a5',
    yellow: '#fde047',
  };
  return (
    <div
      style={{
        background: colorMap[color],
        padding: '0.5rem 1rem',
        borderRadius: 'var(--radius)',
        textAlign: 'center',
      }}
    >
      <p style={{ fontSize: '1.25rem', fontWeight: 700, color: textMap[color] }}>{value}</p>
      <p style={{ fontSize: '0.75rem', color: 'hsl(var(--muted-foreground))' }}>{label}</p>
    </div>
  );
}
