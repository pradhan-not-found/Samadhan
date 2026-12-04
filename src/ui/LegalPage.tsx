import Link from 'next/link';
import type { ReactNode } from 'react';
import { LogoMark } from './brand/Logo';
import styles from './LegalPage.module.css';

export interface LegalSection {
  readonly heading: string;
  readonly body: ReactNode;
}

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
    <div className={styles.page}>
      <main id="main-content" className={styles.card}>
        <Link href="/" className={styles.brand}>
          <LogoMark size={28} />
          Samadhan
        </Link>
        <h1 className={styles.title}>{title}</h1>
        <div className={styles.body}>
          <p className={styles.paragraph}>Last updated: {updated}</p>
          {sections.map((section, index) => (
            <section key={section.heading}>
              <h2 className={styles.heading}>
                {index + 1}. {section.heading}
              </h2>
              <p className={styles.paragraph}>{section.body}</p>
            </section>
          ))}
          <div className={styles.footer}>
            <Link href="/" className={styles.homeLink}>
              Back to home
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
