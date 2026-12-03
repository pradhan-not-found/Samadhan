import Link from 'next/link';
import { LogoMark } from '@/ui/brand/Logo';

export default function NotFound() {
  return (
    <div
      style={{
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fafafa',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: '-10%',
          left: '-5%',
          width: '500px',
          height: '500px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(99,102,241,0.08) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          bottom: '-10%',
          right: '-5%',
          width: '400px',
          height: '400px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(139,92,246,0.07) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />
      <nav
        aria-label="Main"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          display: 'flex',
          alignItems: 'center',
          padding: '1rem 2rem',
          backgroundColor: 'rgba(255,255,255,0.85)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid rgba(0,0,0,0.06)',
          zIndex: 100,
        }}
      >
        <Link
          href="/"
          style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', textDecoration: 'none', color: '#111' }}
        >
          <LogoMark size={28} />
          <span style={{ fontWeight: 700, fontSize: '1.1rem', letterSpacing: '-0.02em' }}>Samadhan</span>
        </Link>
      </nav>
      <main
        id="main-content"
        className="animate-fade-in"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          padding: '2rem',
          maxWidth: '560px',
        }}
      >
        <div
          aria-hidden="true"
          style={{
            fontSize: 'clamp(7rem, 20vw, 10rem)',
            fontWeight: 900,
            lineHeight: 1,
            letterSpacing: '-0.05em',
            background: 'linear-gradient(135deg, #e2e8f0 0%, #cbd5e1 50%, #e2e8f0 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            marginBottom: '0.5rem',
            userSelect: 'none',
          }}
        >
          404
        </div>
        <div
          aria-hidden="true"
          style={{
            width: '64px',
            height: '64px',
            borderRadius: '16px',
            background: 'linear-gradient(135deg, #6366f115, #8b5cf615)',
            border: '1px solid rgba(99,102,241,0.15)',
            display: 'grid',
            placeItems: 'center',
            marginBottom: '1.5rem',
          }}
        >
          <svg
            width="28"
            height="28"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#6366f1"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
            <line x1="11" y1="8" x2="11" y2="12" />
            <line x1="11" y1="16" x2="11.01" y2="16" />
          </svg>
        </div>
        <h1
          style={{
            fontSize: 'clamp(1.4rem, 4vw, 1.9rem)',
            fontWeight: 700,
            color: '#111',
            margin: '0 0 0.75rem 0',
            letterSpacing: '-0.02em',
          }}
        >
          Page not found
        </h1>
        <p style={{ fontSize: '1rem', color: '#64748b', lineHeight: 1.7, margin: '0 0 2rem 0' }}>
          The page you&apos;re looking for doesn&apos;t exist or has been moved. Let&apos;s get you back to resolving
          civic issues.
        </p>
        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          <Link
            href="/"
            className="smd-lift"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.75rem 1.5rem',
              backgroundColor: '#111',
              color: '#fff',
              borderRadius: '100px',
              fontWeight: 600,
              fontSize: '0.9rem',
              textDecoration: 'none',
              boxShadow: '0 4px 14px rgba(0,0,0,0.12)',
            }}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              aria-hidden="true"
            >
              <path d="M19 12H5M12 5l-7 7 7 7" />
            </svg>
            Go Home
          </Link>
          <a
            href="/dashboard"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.75rem 1.5rem',
              color: '#111',
              borderRadius: '100px',
              fontWeight: 600,
              fontSize: '0.9rem',
              textDecoration: 'none',
              border: '1.5px solid rgba(0,0,0,0.12)',
            }}
          >
            Dashboard
          </a>
        </div>
      </main>
      <div
        style={{ position: 'fixed', bottom: '1.5rem', fontSize: '0.78rem', color: '#64748b', letterSpacing: '0.03em' }}
      >
        Samadhan · Civic Issue Resolution Platform
      </div>
    </div>
  );
}
