import { Link } from 'react-router-dom';

const FooterLogo = () => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '1rem' }}>
        <div style={{
            width: '32px', height: '32px',
            background: 'var(--primary)',
            borderRadius: '8px',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
        </div>
        <span className="gradient-text" style={{ fontSize: '1.15rem', fontWeight: 700 }}>SkillBridge</span>
    </div>
);

const footerLinks = {
    Platform: [
        { label: 'GitHub Analyzer', to: '/analyzer' },
        { label: 'Job Discovery', to: '/jobs' },
        { label: 'Skill Gap Analysis', to: '/skillgap' },
        { label: 'Challenges', to: '/challenge' },
        { label: 'Leaderboard', to: '/leaderboard' },
    ],
    Company: [
        { label: 'About Us', to: '/about' },
        { label: 'How It Works', to: '/#features' },
        { label: 'Privacy Policy', to: '/privacy' },
        { label: 'Terms of Service', to: '/terms' },
    ],
    Resources: [
        { label: 'Documentation', href: '#' },
        { label: 'API Reference', href: '#' },
        { label: 'GitHub', href: 'https://github.com' },
        { label: 'Changelog', href: '#' },
    ],
};

const socialLinks = [
    {
        label: 'GitHub',
        href: 'https://github.com',
        icon: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
            </svg>
        ),
    },
    {
        label: 'LinkedIn',
        href: 'https://linkedin.com',
        icon: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                <rect x="2" y="9" width="4" height="12" /><circle cx="4" cy="4" r="2" />
            </svg>
        ),
    },
    {
        label: 'Twitter',
        href: 'https://twitter.com',
        icon: (
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
            </svg>
        ),
    },
];

export default function Footer({ sidebarOpen }) {
    const year = new Date().getFullYear();

    return (
        <footer style={{
            borderTop: '1px solid var(--border)',
            background: 'var(--card)',
            marginTop: '6rem',
            marginLeft: sidebarOpen ? '240px' : '64px',
            transition: 'margin-left 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        }}>
            <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '3.5rem 1.5rem 2rem' }}>
                {/* Top Grid */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: '2fr repeat(3, 1fr)',
                    gap: '2.5rem',
                    marginBottom: '3rem',
                }}
                    className="footer-grid"
                >
                    {/* Brand Column */}
                    <div>
                        <FooterLogo />
                        <p style={{
                            fontSize: '0.875rem',
                            color: 'var(--muted-foreground)',
                            lineHeight: 1.7,
                            maxWidth: '280px',
                            marginBottom: '1.5rem',
                        }}>
                            AI-powered skill intelligence platform that bridges the gap between your current skills and your dream career.
                        </p>
                        {/* Social Links */}
                        <div style={{ display: 'flex', gap: '0.6rem' }}>
                            {socialLinks.map((s) => (
                                <a
                                    key={s.label}
                                    href={s.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    title={s.label}
                                    style={{
                                        width: '36px', height: '36px',
                                        borderRadius: 'var(--radius)',
                                        border: '1px solid var(--border)',
                                        background: 'var(--secondary)',
                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        color: 'var(--muted-foreground)',
                                        transition: 'all 0.2s ease',
                                        textDecoration: 'none',
                                    }}
                                    onMouseEnter={e => { e.currentTarget.style.color = 'var(--primary)'; e.currentTarget.style.borderColor = 'var(--primary)'; }}
                                    onMouseLeave={e => { e.currentTarget.style.color = 'var(--muted-foreground)'; e.currentTarget.style.borderColor = 'var(--border)'; }}
                                >
                                    {s.icon}
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Link Columns */}
                    {Object.entries(footerLinks).map(([section, links]) => (
                        <div key={section}>
                            <h4 style={{
                                fontSize: '0.8rem', fontWeight: 700,
                                textTransform: 'uppercase', letterSpacing: '0.08em',
                                color: 'var(--foreground)',
                                marginBottom: '1rem',
                            }}>
                                {section}
                            </h4>
                            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                                {links.map((l) => (
                                    <li key={l.label}>
                                        {l.to ? (
                                            <Link
                                                to={l.to}
                                                style={{
                                                    fontSize: '0.875rem',
                                                    color: 'var(--muted-foreground)',
                                                    textDecoration: 'none',
                                                    transition: 'color 0.2s ease',
                                                }}
                                                onMouseEnter={e => { e.currentTarget.style.color = 'var(--primary)'; }}
                                                onMouseLeave={e => { e.currentTarget.style.color = 'var(--muted-foreground)'; }}
                                            >
                                                {l.label}
                                            </Link>
                                        ) : (
                                            <a
                                                href={l.href}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                style={{
                                                    fontSize: '0.875rem',
                                                    color: 'var(--muted-foreground)',
                                                    textDecoration: 'none',
                                                    transition: 'color 0.2s ease',
                                                }}
                                                onMouseEnter={e => { e.currentTarget.style.color = 'var(--primary)'; }}
                                                onMouseLeave={e => { e.currentTarget.style.color = 'var(--muted-foreground)'; }}
                                            >
                                                {l.label}
                                            </a>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                {/* Contact Bar */}
                <div style={{
                    padding: '1.25rem 1.5rem',
                    borderRadius: 'var(--radius)',
                    background: 'var(--secondary)',
                    border: '1px solid var(--border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '1rem',
                    marginBottom: '2rem',
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                            <polyline points="22,6 12,13 2,6" />
                        </svg>
                        <span style={{ fontSize: '0.875rem', color: 'var(--muted-foreground)' }}>
                            Have questions or feedback?
                        </span>
                        <a
                            href="mailto:contact@skillbridge.dev"
                            style={{ fontSize: '0.875rem', color: 'var(--primary)', textDecoration: 'none', fontWeight: 500 }}
                        >
                            contact@skillbridge.dev
                        </a>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'var(--green)', animation: 'pulse-glow 2s ease-in-out infinite' }} />
                        <span style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)' }}>All systems operational</span>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    paddingTop: '1.5rem', borderTop: '1px solid var(--border)',
                    flexWrap: 'wrap', gap: '0.75rem',
                }}>
                    <p style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)' }}>
                        © {year} SkillBridge. Built for the AMD Hackathon.
                    </p>
                    <div style={{ display: 'flex', gap: '1.25rem' }}>
                        {['Privacy Policy', 'Terms of Service', 'Cookie Policy'].map((item) => (
                            <a
                                key={item}
                                href="#"
                                style={{ fontSize: '0.8rem', color: 'var(--muted-foreground)', textDecoration: 'none' }}
                                onMouseEnter={e => { e.currentTarget.style.color = 'var(--foreground)'; }}
                                onMouseLeave={e => { e.currentTarget.style.color = 'var(--muted-foreground)'; }}
                            >
                                {item}
                            </a>
                        ))}
                    </div>
                </div>
            </div>

            <style>{`
        @media (max-width: 768px) {
          .footer-grid {
            grid-template-columns: 1fr 1fr !important;
          }
        }
        @media (max-width: 480px) {
          .footer-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
        </footer>
    );
}
