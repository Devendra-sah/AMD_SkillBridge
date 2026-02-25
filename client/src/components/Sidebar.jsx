import { Link, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';

const SidebarIcon = ({ name }) => {
  const icons = {
    home: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
    profile: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="8" r="4" /><path d="M20 21a8 8 0 1 0-16 0" />
      </svg>
    ),
    analyzer: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
    ),
    jobs: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
      </svg>
    ),
    skillgap: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" />
      </svg>
    ),
    challenge: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
      </svg>
    ),
    leaderboard: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
      </svg>
    ),
    chevronLeft: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="15 18 9 12 15 6" />
      </svg>
    ),
    chevronRight: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="9 18 15 12 9 6" />
      </svg>
    ),
  };
  return icons[name] || null;
};

const navLinks = [
  { path: '/', label: 'Home', icon: 'home' },
  { path: '/analyzer', label: 'Analyzer', icon: 'analyzer' },
  { path: '/jobs', label: 'Jobs', icon: 'jobs' },
  { path: '/skillgap', label: 'Skill Gap', icon: 'skillgap' },
  { path: '/challenge', label: 'Challenge', icon: 'challenge' },
  { path: '/leaderboard', label: 'Leaderboard', icon: 'leaderboard' },
  { path: '/profile', label: 'Profile', icon: 'profile' },
];

export default function Sidebar({ isOpen, onToggle }) {
  const location = useLocation();
  const [isHovered, setIsHovered] = useState(false);

  // Expand sidebar on hover when collapsed
  const expanded = isOpen || isHovered;

  return (
    <>
      {/* Sidebar */}
      <aside
        onMouseEnter={() => !isOpen && setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        style={{
          position: 'fixed',
          top: '64px',
          left: 0,
          bottom: 0,
          width: expanded ? '240px' : '64px',
          background: 'var(--card)',
          borderRight: '1px solid var(--border)',
          zIndex: 40,
          transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          display: 'flex',
          flexDirection: 'column',
          overflowX: 'hidden',
        }}
      >
        {/* Navigation Links */}
        <nav style={{ flex: 1, padding: '1rem 0.75rem', overflowY: 'auto' }}>
          {navLinks.map((link) => {
            const active = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                title={!expanded ? link.label : undefined}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.75rem',
                  marginBottom: '0.25rem',
                  borderRadius: 'var(--radius)',
                  fontSize: '0.9rem',
                  fontWeight: 500,
                  textDecoration: 'none',
                  whiteSpace: 'nowrap',
                  color: active ? 'var(--primary)' : 'var(--muted-foreground)',
                  background: active ? 'color-mix(in oklch, var(--primary) 12%, transparent)' : 'transparent',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={e => {
                  if (!active) {
                    e.currentTarget.style.color = 'var(--foreground)';
                    e.currentTarget.style.background = 'var(--secondary)';
                  }
                }}
                onMouseLeave={e => {
                  if (!active) {
                    e.currentTarget.style.color = 'var(--muted-foreground)';
                    e.currentTarget.style.background = 'transparent';
                  }
                }}
              >
                <span style={{ flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <SidebarIcon name={link.icon} />
                </span>
                <span style={{
                  opacity: expanded ? 1 : 0,
                  transform: expanded ? 'translateX(0)' : 'translateX(-10px)',
                  transition: 'opacity 0.2s ease, transform 0.2s ease',
                }}>
                  {link.label}
                </span>
              </Link>
            );
          })}
        </nav>

        {/* Toggle Button */}
        <div style={{
          padding: '0.75rem',
          borderTop: '1px solid var(--border)',
        }}>
          <button
            onClick={onToggle}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: expanded ? 'flex-start' : 'center',
              gap: '0.75rem',
              padding: '0.75rem',
              borderRadius: 'var(--radius)',
              background: 'var(--secondary)',
              border: '1px solid var(--border)',
              cursor: 'pointer',
              color: 'var(--muted-foreground)',
              fontSize: '0.85rem',
              fontWeight: 500,
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.color = 'var(--foreground)';
              e.currentTarget.style.borderColor = 'var(--primary)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.color = 'var(--muted-foreground)';
              e.currentTarget.style.borderColor = 'var(--border)';
            }}
          >
            <SidebarIcon name={isOpen ? 'chevronLeft' : 'chevronRight'} />
            {expanded && <span>{isOpen ? 'Collapse' : 'Expand'}</span>}
          </button>
        </div>
      </aside>

      {/* Styles for hiding sidebar on mobile */}
      <style>{`
        @media (max-width: 768px) {
          aside {
            display: none !important;
          }
        }
      `}</style>
    </>
  );
}
