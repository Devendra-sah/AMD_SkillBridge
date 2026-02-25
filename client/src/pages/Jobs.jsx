import { useState, useEffect } from 'react';
import JobCard from '../components/JobCard';
import SkillTag from '../components/SkillTag';

const API_BASE = '/api';

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [scraping, setScraping] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [search, setSearch] = useState('');
  const [scrapeParams, setScrapeParams] = useState({
    searchTerm: 'software engineer',
    location: 'India',
    count: 15,
  });

  // Auto-fetch on initial load with default params
  useEffect(() => {
    handleFetchJobs();
  }, []);

  const handleFetchJobs = async (params = scrapeParams) => {
    setScraping(true);
    setLoading(true);
    try {
      console.log('Fetching jobs with params:', params);
      const res = await fetch(`${API_BASE}/jobs/scrape`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      const data = await res.json();
      console.log('Received data:', data);
      if (data.success && data.jobs) {
        setJobs(data.jobs);
      }
    } catch (err) {
      console.error('Error fetching jobs:', err);
    }
    setScraping(false);
    setLoading(false);
  };

  const scrapeJobs = () => {
    // Pass current scrapeParams explicitly
    handleFetchJobs(scrapeParams);
  };

  const filteredJobs = jobs.filter(
    (j) =>
      j.title.toLowerCase().includes(search.toLowerCase()) ||
      j.company.toLowerCase().includes(search.toLowerCase()) ||
      j.requiredSkills?.some((s) => s.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '2rem 1.5rem' }}>
      <h1 className="section-title">Job Discovery</h1>
      <p className="section-subtitle">Browse LinkedIn jobs with extracted skill requirements</p>

      {/* Search & Scrape Controls */}
      <div className="card animate-fade-in" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'end' }}>
          <div style={{ flex: '1', minWidth: '200px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.35rem', color: 'hsl(var(--muted-foreground))' }}>
              Search Jobs
            </label>
            <input
              type="text"
              className="input"
              placeholder="Search by title, company, or skill..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div style={{ minWidth: '140px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.35rem', color: 'hsl(var(--muted-foreground))' }}>
              Search Term
            </label>
            <input
              type="text"
              className="input"
              value={scrapeParams.searchTerm}
              onChange={(e) => setScrapeParams(prev => ({ ...prev, searchTerm: e.target.value }))}
            />
          </div>
          <div style={{ minWidth: '120px' }}>
            <label style={{ display: 'block', fontSize: '0.85rem', marginBottom: '0.35rem', color: 'hsl(var(--muted-foreground))' }}>
              Location
            </label>
            <input
              type="text"
              className="input"
              value={scrapeParams.location}
              onChange={(e) => setScrapeParams(prev => ({ ...prev, location: e.target.value }))}
            />
          </div>
          <button className="btn-primary" onClick={scrapeJobs} disabled={scraping}>
            {scraping ? (
              <>
                <span className="spinner" style={{ width: '14px', height: '14px' }}></span>
                Scraping...
              </>
            ) : (
              '🔄 Fetch New Jobs'
            )}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ display: 'grid', gridTemplateColumns: selectedJob ? '1fr 1fr' : '1fr', gap: '1.5rem' }}>
        {/* Jobs List */}
        <div>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '3rem' }}>
              <div className="spinner" style={{ margin: '0 auto 1rem' }}></div>
              <p style={{ color: 'hsl(var(--muted-foreground))' }}>Loading jobs...</p>
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="card" style={{ textAlign: 'center', padding: '3rem' }}>
              <span style={{ fontSize: '3rem', display: 'block', marginBottom: '1rem' }}>💼</span>
              <h3 style={{ fontWeight: 600, marginBottom: '0.5rem' }}>No Jobs Found</h3>
              <p style={{ color: 'hsl(var(--muted-foreground))', marginBottom: '1rem' }}>
                {jobs.length === 0
                  ? 'Click "Fetch New Jobs" to scrape LinkedIn listings.'
                  : 'No jobs match your search.'}
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {filteredJobs.map((job, i) => (
                <div
                  key={job.id}
                  className="animate-fade-in"
                  style={{ animationDelay: `${i * 0.05}s`, opacity: 0 }}
                >
                  <JobCard
                    job={job}
                    selected={selectedJob?.id === job.id}
                    onSelect={setSelectedJob}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Job Detail */}
        {selectedJob && (
          <div className="card animate-fade-in" style={{ position: 'sticky', top: '80px', alignSelf: 'start' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
              <div>
                <h2 style={{ fontSize: '1.35rem', fontWeight: 600, marginBottom: '0.25rem' }}>{selectedJob.title}</h2>
                <p style={{ color: 'hsl(var(--muted-foreground))' }}>
                  {selectedJob.company} • {selectedJob.location}
                </p>
              </div>
              <button
                className="btn-secondary"
                style={{ padding: '0.35rem 0.5rem', fontSize: '0.8rem' }}
                onClick={() => setSelectedJob(null)}
              >
                ✕
              </button>
            </div>

            <span className={`badge badge-${getExpBadge(selectedJob.experienceLevel)}`} style={{ marginBottom: '1rem', display: 'inline-block' }}>
              {selectedJob.experienceLevel || 'Mid-Level'}
            </span>

            {/* Required Skills */}
            {selectedJob.requiredSkills?.length > 0 && (
              <div style={{ marginBottom: '1rem' }}>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.5rem' }}>Required Skills</h4>
                <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                  {selectedJob.requiredSkills.map((skill, i) => (
                    <SkillTag key={i} skill={skill} variant="violet" />
                  ))}
                </div>
              </div>
            )}

            {/* Preferred Skills */}
            {selectedJob.preferredSkills?.length > 0 && (
              <div style={{ marginBottom: '1rem' }}>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.5rem' }}>Preferred Skills</h4>
                <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                  {selectedJob.preferredSkills.map((skill, i) => (
                    <SkillTag key={i} skill={skill} variant="cyan" />
                  ))}
                </div>
              </div>
            )}

            {/* Description */}
            {selectedJob.description && (
              <div style={{ marginBottom: '1rem' }}>
                <h4 style={{ fontSize: '0.9rem', fontWeight: 600, marginBottom: '0.5rem' }}>Description</h4>
                <p style={{ fontSize: '0.85rem', color: 'hsl(var(--muted-foreground))', lineHeight: 1.6, maxHeight: '200px', overflow: 'auto' }}>
                  {selectedJob.description}
                </p>
              </div>
            )}

            {/* Actions */}
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <a
                href={`/skillgap?jobId=${selectedJob.id}`}
                className="btn-primary"
                style={{ flex: 1, justifyContent: 'center' }}
              >
                📊 Analyze Skill Gap
              </a>
              {selectedJob.sourceUrl && (
                <a
                  href={selectedJob.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary"
                >
                  🔗 View Original
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function getExpBadge(level) {
  if (!level) return 'violet';
  const l = level.toLowerCase();
  if (l.includes('senior') || l.includes('lead')) return 'red';
  if (l.includes('entry') || l.includes('junior')) return 'green';
  return 'yellow';
}
