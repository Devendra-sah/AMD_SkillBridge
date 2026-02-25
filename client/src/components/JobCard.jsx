import SkillTag from './SkillTag';

export default function JobCard({ job, onSelect, selected = false }) {
  return (
    <div
      className={`card ${selected ? 'glow-violet' : ''}`}
      onClick={() => onSelect?.(job)}
      style={{
        cursor: 'pointer',
        borderColor: selected ? 'var(--violet)' : undefined,
        transition: 'all 0.2s ease',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.75rem' }}>
        <div>
          <h3 style={{ fontWeight: 600, fontSize: '1.05rem', marginBottom: '0.25rem' }}>{job.title}</h3>
          <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: '0.9rem' }}>
            {job.company} • {job.location}
          </p>
        </div>
        <span className={`badge badge-${getExpBadge(job.experienceLevel)}`}>
          {job.experienceLevel || 'Mid-Level'}
        </span>
      </div>

      {/* Required Skills */}
      {job.requiredSkills?.length > 0 && (
        <div style={{ marginBottom: '0.75rem' }}>
          <p style={{ fontSize: '0.75rem', color: 'hsl(var(--muted-foreground))', marginBottom: '0.35rem' }}>Required</p>
          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
            {job.requiredSkills.slice(0, 6).map((skill, i) => (
              <SkillTag key={i} skill={skill} variant="violet" />
            ))}
            {job.requiredSkills.length > 6 && (
              <span style={{ fontSize: '0.78rem', color: 'hsl(var(--muted-foreground))' }}>
                +{job.requiredSkills.length - 6} more
              </span>
            )}
          </div>
        </div>
      )}

      {/* Preferred Skills */}
      {job.preferredSkills?.length > 0 && (
        <div>
          <p style={{ fontSize: '0.75rem', color: 'hsl(var(--muted-foreground))', marginBottom: '0.35rem' }}>Preferred</p>
          <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
            {job.preferredSkills.slice(0, 4).map((skill, i) => (
              <SkillTag key={i} skill={skill} variant="cyan" />
            ))}
          </div>
        </div>
      )}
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
