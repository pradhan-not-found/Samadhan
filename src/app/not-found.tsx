import Link from 'next/link';
import { LogoMark } from '@/ui/brand/Logo';
import styles from './not-found.module.css';

export default function NotFound() {
  return (
    <div className={styles.page}>
      <div aria-hidden="true" className={`${styles.glow} ${styles.glowTop}`} />
      <div aria-hidden="true" className={`${styles.glow} ${styles.glowBottom}`} />
      <nav aria-label="Main" className={styles.nav}>
        <Link href="/" className={styles.brand}>
          <LogoMark size={28} />
          <span className={styles.brandName}>Samadhan</span>
        </Link>
      </nav>
      <main id="main-content" className={`animate-fade-in ${styles.main}`}>
        <div aria-hidden="true" className={styles.code}>
          404
        </div>
        <div aria-hidden="true" className={styles.icon}>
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
        <h1 className={styles.title}>Page not found</h1>
        <p className={styles.text}>
          The page you&apos;re looking for doesn&apos;t exist or has been moved. Let&apos;s get you back to resolving
          civic issues.
        </p>
        <div className={styles.actions}>
          <Link href="/" className={`smd-lift ${styles.action} ${styles.primary}`}>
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
          <a href="/dashboard" className={`${styles.action} ${styles.secondary}`}>
            Dashboard
          </a>
        </div>
      </main>
      <footer className={styles.footer}>Samadhan · Civic Issue Resolution Platform</footer>
    </div>
  );
}
