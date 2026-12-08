import { FEATURES, FeatureCard } from '@/ui/landing/FeatureCard';
import { HeroDashboardPreview } from '@/ui/landing/HeroDashboardPreview';
import styles from '../page.module.css';
import { stack } from './landing-data';

/** "The AI Platform India Builds On": the interactive dashboard preview between two glows. */
export function PlatformSection() {
  return (
    <section id="platform" className="section card-page smd-anchor" style={stack(2)} aria-labelledby="platform-heading">
      <div className={`container ${styles.raised}`}>
        <div className={styles.platformIntro}>
          <h2 id="platform-heading" className={styles.platformTitle}>
            The AI Platform
            <br />
            India Builds On
          </h2>
        </div>
        <div className={styles.previewStage}>
          <div className={`${styles.glow} ${styles.glowLeft}`} aria-hidden="true" />
          <div className={`${styles.glow} ${styles.glowRight}`} aria-hidden="true" />
          <HeroDashboardPreview />
        </div>
      </div>
    </section>
  );
}

/** Grid of the core feature cards. */
export function FeaturesSection() {
  return (
    <section id="features" className="section card-page smd-anchor" style={stack(3)} aria-labelledby="features-heading">
      <div className="container">
        <div className={styles.featuresIntro}>
          <h2 id="features-heading">Core Features</h2>
          <p className="text-muted">Discover our community-driven tools.</p>
        </div>
        <div className="features-grid">
          {FEATURES.map((feature) => (
            <FeatureCard key={feature.title} feature={feature} />
          ))}
        </div>
      </div>
    </section>
  );
}
