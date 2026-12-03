import { LogoMark } from '../brand/Logo';

const REPO = 'https://github.com/pradhan-not-found/Samadhan';

const COLUMNS: readonly { title: string; links: readonly { label: string; href?: string }[]; className?: string }[] = [
  {
    title: 'Products',
    links: [
      { label: 'Citizen App', href: '#platform' },
      { label: 'AI Dashboard', href: '#platform' },
      { label: 'Impact Tracker', href: '#gamification' },
      { label: 'Gov Portal', href: '#vision' },
      { label: 'Data Insights', href: '#features' },
    ],
  },
  {
    title: 'APIs',
    links: [
      { label: 'Issue Detection', href: '#features' },
      { label: 'Auto-Routing', href: '#features' },
      { label: 'Image Analysis', href: '#features' },
      { label: 'Predictive Model', href: '#features' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Documentation', href: `${REPO}#readme` },
      { label: 'API Pricing' },
      { label: 'Integrations' },
      { label: 'Customer Stories' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About Us', href: `${REPO}#readme` },
      { label: 'Careers' },
      { label: 'Contact Us', href: '/contact' },
      { label: 'Blogs' },
      { label: 'Brand Guidelines' },
    ],
  },
  {
    title: 'Legal',
    className: 'legal-col',
    links: [
      { label: 'Trust Center', href: '/privacy' },
      { label: 'Terms of Service', href: '/terms' },
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'EULA', href: '/terms' },
    ],
  },
];

const SOCIAL = [
  {
    label: 'LinkedIn',
    path: (
      <>
        <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
        <rect x="2" y="9" width="4" height="12" />
        <circle cx="4" cy="4" r="2" />
      </>
    ),
  },
  {
    label: 'X',
    path: (
      <>
        <path d="M4 4l11.733 16h4.267l-11.733-16z" />
        <path d="M4 20l6.768-6.768m2.46-2.46l6.772-6.772" />
      </>
    ),
  },
  {
    label: 'YouTube',
    path: (
      <>
        <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33 2.78 2.78 0 0 0 1.94 2c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.33 29 29 0 0 0-.46-5.33z" />
        <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
      </>
    ),
  },
  {
    label: 'GitHub',
    href: REPO,
    path: (
      <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
    ),
  },
];

export function Footer() {
  return (
    <footer className="footer card-page" style={{ '--stack-index': 7 } as React.CSSProperties}>
      <div
        className="container"
        style={{
          position: 'relative',
          zIndex: 10,
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          paddingBottom: '2rem',
        }}
      >
        <div className="footer-grid">
          <div className="footer-col" style={{ display: 'flex', flexDirection: 'column' }}>
            <div
              className="logo"
              style={{
                marginBottom: '0.5rem',
                fontSize: '1.4rem',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                color: '#111',
              }}
            >
              <LogoMark size={28} />
              Samadhan
            </div>
            <p style={{ fontSize: '0.8rem', color: '#6b7280', marginBottom: '2rem', lineHeight: 1.5 }}>
              Resolution for India starts here
            </p>
            <div
              style={{
                fontSize: '0.7rem',
                textTransform: 'uppercase',
                letterSpacing: '0.1em',
                color: '#6b7280',
                marginBottom: '0.75rem',
                fontWeight: 600,
              }}
            >
              Find us at
            </div>
            <div className="smd-footer-social" style={{ display: 'flex', gap: '0.9rem', marginBottom: '2.5rem' }}>
              {SOCIAL.map((item) => (
                <a
                  key={item.label}
                  href={item.href ?? REPO}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Samadhan on ${item.label}`}
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    {item.path}
                  </svg>
                </a>
              ))}
            </div>
            <div style={{ fontSize: '0.78rem', color: '#6b7280', lineHeight: 1.7 }}>
              <div style={{ marginBottom: '0.3rem' }}>© 2026 Samadhan. All rights reserved.</div>
              <div>
                Built by{' '}
                <a
                  href={REPO}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: '#4f46e5', fontWeight: 600, textDecoration: 'none' }}
                >
                  @pradhan-not-found
                </a>
              </div>
            </div>
          </div>
          {COLUMNS.map((column) => (
            <div key={column.title} className={`footer-col ${column.className ?? ''}`}>
              <h2 className="smd-footer-heading">{column.title}</h2>
              <ul>
                {column.links.map((link) => (
                  <li key={link.label}>
                    {link.href ? <a href={link.href}>{link.label}</a> : <span>{link.label}</span>}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="footer-massive-logo-wrapper" aria-hidden="true">
          <div className="footer-massive-logo">samadhan</div>
        </div>
      </div>
    </footer>
  );
}
