export default function RoadmapTimeline({ roadmap }) {
  if (!roadmap || roadmap.length === 0) {
    return <p style={{ color: 'hsl(var(--muted-foreground))' }}>No learning roadmap available.</p>;
  }

  return (
    <div style={{ position: 'relative', paddingLeft: '2rem' }}>
      {/* Vertical line */}
      <div
        style={{
          position: 'absolute',
          left: '7px',
          top: 0,
          bottom: 0,
          width: '2px',
          background: 'linear-gradient(to bottom, var(--violet), var(--cyan))',
        }}
      />

      {roadmap.map((item, index) => (
        <div
          key={index}
          className="animate-fade-in"
          style={{
            position: 'relative',
            marginBottom: '1.5rem',
            animationDelay: `${index * 0.1}s`,
            opacity: 0,
          }}
        >
          {/* Dot */}
          <div
            style={{
              position: 'absolute',
              left: '-2rem',
              top: '0.25rem',
              width: '16px',
              height: '16px',
              borderRadius: '50%',
              background: item.priority === 'required' ? 'var(--violet)' : 'var(--cyan)',
              border: '3px solid hsl(var(--background))',
            }}
          />

          {/* Content */}
          <div className="card" style={{ padding: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '0.5rem' }}>
              <h4 style={{ fontWeight: 600, fontSize: '1rem' }}>
                {item.step}. {item.skill}
              </h4>
              <span className={`badge ${item.priority === 'required' ? 'badge-violet' : 'badge-cyan'}`}>
                {item.priority}
              </span>
            </div>

            <p style={{ fontSize: '0.85rem', color: 'hsl(var(--muted-foreground))', marginBottom: '0.75rem' }}>
              Est. {item.estimated_weeks} week{item.estimated_weeks > 1 ? 's' : ''}
            </p>

            <ul style={{ marginBottom: '0.75rem', paddingLeft: '1rem' }}>
              {item.steps.map((step, i) => (
                <li key={i} style={{ fontSize: '0.85rem', marginBottom: '0.25rem', color: 'hsl(var(--foreground))' }}>
                  {step}
                </li>
              ))}
            </ul>

            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {item.resources?.map((res, i) => (
                <a
                  key={i}
                  href={res.startsWith('http') ? res : `https://${res}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="skill-tag skill-tag-cyan"
                  style={{ textDecoration: 'none' }}
                >
                  📚 {res}
                </a>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
