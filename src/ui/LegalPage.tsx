import Link from 'next/link';
import type { ReactNode } from 'react';
import { LogoMark } from './brand/Logo';

export interface LegalSection {
  readonly heading: string;
  readonly body: ReactNode;
}

const H2 = { fontSize: '1.5rem', color: '#111', marginTop: '2rem', marginBottom: '1rem' } as const;
const P = { marginBottom: '1rem' } as const;

/** Shared shell for the original Terms of Service and Privacy Policy pages. */
export function LegalPage({
  title,
  updated,
  sections,
}: {
  readonly title: string;
  readonly updated: string;
  readonly sections: readonly LegalSection[];
}) {
  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#f7f6f2',
        padding: '4rem 1.25rem',
        fontFamily: 'var(--font-sans), system-ui, sans-serif',
      }}
    >
      <main
        id="main-content"
        style={{
          maxWidth: '800px',
          margin: '0 auto',
          backgroundColor: '#fff',
          padding: 'clamp(1.5rem, 5vw, 3rem)',
          borderRadius: '16px',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
        }}
      >
        <Link
          href="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            textDecoration: 'none',
            color: '#111',
            fontWeight: 600,
            fontSize: '1.25rem',
            marginBottom: '2rem',
          }}
        >
          <LogoMark size={28} />
          Samadhan
        </Link>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '1.5rem', fontFamily: 'var(--font-display)', color: '#111' }}>
          {title}
        </h1>
        <div style={{ color: '#4b5563', lineHeight: 1.7 }}>
          <p style={P}>Last updated: {updated}</p>
          {sections.map((section, index) => (
            <section key={section.heading}>
              <h2 style={H2}>
                {index + 1}. {section.heading}
              </h2>
              <p style={P}>{section.body}</p>
            </section>
          ))}
          <div style={{ marginTop: '3rem', paddingTop: '1.5rem', borderTop: '1px solid #e5e7eb' }}>
            <Link href="/" style={{ color: '#111', fontWeight: 500, textDecoration: 'underline' }}>
              Back to home
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
