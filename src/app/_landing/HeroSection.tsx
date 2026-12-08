/* eslint-disable @next/next/no-img-element -- static decorative assets, sized by the original CSS */
import { LogoMark } from '@/ui/brand/Logo';
import styles from '../page.module.css';
import { PARTNER_LOGOS, stack } from './landing-data';

/** Endless partner-logo marquee: the list twice, the second copy hidden from assistive tech. */
function LogoStrip() {
  return (
    <div className={`logo-strip-hero ${styles.logoStrip}`}>
      <div className={`container ${styles.centered}`}>
        <h2 className={`logo-strip-title ${styles.logoStripTitle}`}>Built for India&apos;s public service ecosystem</h2>
        <div className="logo-marquee-container">
          <div className="logo-marquee">
            {[...PARTNER_LOGOS, ...PARTNER_LOGOS].map((logo, index) => (
              <img
                key={`${logo.src}-${String(index)}`}
                src={logo.src}
                alt={index < PARTNER_LOGOS.length ? logo.alt : ''}
                aria-hidden={index >= PARTNER_LOGOS.length ? true : undefined}
                className="trusted-logo"
                loading="lazy"
                decoding="async"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Landing hero: headline, calls to action and the partner-logo strip. */
export function HeroSection() {
  return (
    <section id="top" className={`hero card-page smd-hero-dusk ${styles.hero}`} style={stack(1)}>
      <div className="smd-hero-arcs" aria-hidden="true" />
      <div className="smd-hero-grain" aria-hidden="true" />
      <div className={styles.heroCenter}>
        <div className={`hero-content ${styles.heroContent}`}>
          <LogoMark size={35} className="hero-motif dark-motif" />
          <div className="hero-subtitle-box">
            <span className="hero-subtitle-text">Community Hero Platform</span>
          </div>
          <h1 className="hero-title-centered smd-hero-title">Empowering the civic revolutionary</h1>
          <p className="hero-description-centered">
            Report a civic problem by text, voice or photo, in your own language. Gemini triages it, safety rules route
            it to the right department, and an officer verifies it before action.
          </p>
          <div className="hero-actions-wrapper">
            <a href="/signup" className={`btn-hero-dark ${styles.heroButton}`}>
              Sign up
            </a>
            <a href="/contact" className={`btn-hero-light ${styles.heroButton}`}>
              Contact Us
            </a>
          </div>
        </div>
      </div>

      <LogoStrip />
    </section>
  );
}
