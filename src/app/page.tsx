/* eslint-disable @next/next/no-img-element -- static decorative assets, sized by the original CSS */
import type { CSSProperties, ReactNode } from 'react';
import { CookieBanner } from '@/ui/landing/CookieBanner';
import { FEATURES, FeatureCard } from '@/ui/landing/FeatureCard';
import { Footer } from '@/ui/landing/Footer';
import { HeroDashboardPreview } from '@/ui/landing/HeroDashboardPreview';
import { JoinNow } from '@/ui/landing/JoinNow';
import { LandingNav } from '@/ui/landing/LandingNav';
import { GamificationPreview, VisionPreview } from '@/ui/landing/PreviewPanels';
import { initials } from '@/ui/lib/format';

const stack = (index: number, extra: CSSProperties = {}): CSSProperties =>
  ({ '--stack-index': index, ...extra }) as CSSProperties;

const PARTNER_LOGOS = [
  { src: '/logos/CPGRAMS.png', alt: 'CPGRAMS' },
  { src: '/logos/NUDM (National Urban Digital Mission).png', alt: 'National Urban Digital Mission' },
  { src: '/logos/jalsakthi.png', alt: 'Ministry of Jal Shakti' },
  { src: '/logos/ministry of healthcare.png', alt: 'Ministry of Health and Family Welfare' },
  { src: '/logos/ministry of houssing .png', alt: 'Ministry of Housing and Urban Affairs' },
  { src: '/logos/powermisnister.png', alt: 'Ministry of Power' },
];

const TESTIMONIALS = [
  {
    name: 'Rahul S.',
    city: 'Kolkata',
    text: 'I’ve been complaining about the massive pothole on EM Bypass for three months. It’s a severe safety hazard, but no one from the municipality has even acknowledged the issue.',
  },
  {
    name: 'Priya M.',
    city: 'Delhi',
    text: 'The streetlights in Sector 4 have been out for weeks. I filed a report on the official portal, but it just says ‘Pending’ with no timeline or updates on resolution.',
  },
  {
    name: 'Anil K.',
    city: 'Mumbai',
    text: 'We have a huge garbage dump accumulating near the local school. I’ve tweeted, emailed, and called the authorities, but the issue hasn’t been resolved yet.',
  },
  {
    name: 'Sneha R.',
    city: 'Chennai',
    text: 'Waterlogging during the monsoon is getting worse every year. We submit complaints, but there’s absolutely no transparency on whether any action is actually being taken.',
  },
  {
    name: 'Vikram T.',
    city: 'Bangalore',
    text: 'There’s a broken water pipe wasting hundreds of liters of water in our neighborhood. I complained weeks ago, but the authorities still haven’t sent anyone.',
  },
  {
    name: 'Meera D.',
    city: 'Pune',
    text: 'I feel completely unheard. I filed a grievance about illegal encroachment on the footpath, but my complaint was closed without any actual resolution on the ground.',
  },
];

const PREVIEW_FRAME: CSSProperties = {
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'flex-end',
  alignItems: 'center',
  borderRadius: '24px',
  minHeight: '580px',
  overflow: 'hidden',
  background: 'linear-gradient(to bottom, #13121e 0%, #a5bbfc 116.55%)',
};
const PREVIEW_INNER: CSSProperties = {
  width: '85%',
  height: '550px',
  background: 'white',
  borderRadius: '16px 16px 0 0',
  overflow: 'hidden',
  boxShadow: '0 -10px 30px rgba(0,0,0,0.2)',
  display: 'flex',
  flexDirection: 'column',
};
const CTA: CSSProperties = {
  display: 'inline-flex',
  width: '100%',
  justifyContent: 'center',
  padding: '1rem 3rem',
  fontSize: '1rem',
  borderRadius: '12px',
  backgroundColor: '#1e293b',
  color: 'white',
  textDecoration: 'none',
  fontWeight: 500,
};
const GLOW: CSSProperties = {
  position: 'absolute',
  top: '50%',
  width: '50%',
  height: '150%',
  background: 'radial-gradient(ellipse at center, rgba(140, 165, 255, 0.8) 0%, transparent 70%)',
  transform: 'translateY(-50%)',
  zIndex: -1,
  pointerEvents: 'none',
  filter: 'blur(40px)',
};

function Sparkle() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 2C12 7.52 16.48 12 22 12C16.48 12 12 16.48 12 22C12 16.48 7.52 12 2 12C7.52 12 12 7.52 12 2Z"
        fill="url(#sparkleGrad1)"
      />
    </svg>
  );
}

function Point({ title, children }: { readonly title: string; readonly children: ReactNode }) {
  return (
    <li style={{ display: 'flex', gap: '1rem' }}>
      <div style={{ flexShrink: 0, marginTop: '0.25rem' }}>
        <Sparkle />
      </div>
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '0.5rem', color: 'var(--text-main)' }}>
          {title}
        </h3>
        <p style={{ fontSize: '1rem', color: 'var(--color-text-muted)', margin: 0, lineHeight: 1.6 }}>{children}</p>
      </div>
    </li>
  );
}

function PointList({ children }: { readonly children: ReactNode }) {
  return (
    <ul
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '2rem',
        marginBottom: '3rem',
        listStyle: 'none',
        padding: 0,
      }}
    >
      {children}
    </ul>
  );
}

export default function LandingPage() {
  return (
    <>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
        <defs>
          <linearGradient id="sparkleGrad1" x1="0" y1="0" x2="24" y2="24" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#a3e635" />
            <stop offset="100%" stopColor="#3b82f6" />
          </linearGradient>
        </defs>
      </svg>
      <LandingNav />

      <main id="main-content" className="main-wrapper">
        <section
          id="top"
          className="hero card-page"
          style={stack(1, {
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            paddingBottom: 0,
          })}
        >
          <div className="hero-grid" aria-hidden="true" />
          <div className="hero-glow" aria-hidden="true" />
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%' }}>
            <div className="hero-content" style={{ padding: '0 2rem' }}>
              <img
                src="https://assets.sarvam.ai/assets/motifs/ui/motif.svg"
                alt=""
                aria-hidden="true"
                className="hero-motif dark-motif"
              />
              <div className="hero-subtitle-box">
                <span className="hero-subtitle-text">Community Hero Platform</span>
              </div>
              <h1 className="hero-title-centered smd-hero-title">Empowering the civic revolutionary</h1>
              <p className="hero-description-centered">
                Built on community collaboration. Powered by Gemini-verified categorization. Delivering hyperlocal
                problem resolution.
              </p>
              <div className="hero-actions-wrapper">
                <a
                  href="/signup"
                  className="btn-hero-dark"
                  style={{ padding: '0.8rem 1.8rem', borderRadius: '30px', fontSize: '1rem' }}
                >
                  Sign up
                </a>
                <a
                  href="/contact"
                  className="btn-hero-light"
                  style={{ padding: '0.8rem 1.8rem', borderRadius: '30px', fontSize: '1rem' }}
                >
                  Contact Us
                </a>
              </div>
            </div>
          </div>

          <div
            className="logo-strip-hero"
            style={{ width: '100%', padding: '2rem 0', zIndex: 10, backgroundColor: 'transparent' }}
          >
            <div className="container" style={{ textAlign: 'center' }}>
              <h2
                className="logo-strip-title"
                style={{
                  fontSize: '0.65rem',
                  letterSpacing: '2px',
                  textTransform: 'uppercase',
                  color: 'var(--color-text-muted)',
                  marginBottom: '2rem',
                  fontWeight: 600,
                }}
              >
                Routes to
              </h2>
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
        </section>

        <section
          id="platform"
          className="section card-page smd-anchor"
          style={stack(2)}
          aria-labelledby="platform-heading"
        >
          <div className="container" style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ marginBottom: '3rem', textAlign: 'center' }}>
              <h2
                id="platform-heading"
                style={{
                  fontSize: 'clamp(2.5rem, 5vw, 4rem)',
                  lineHeight: 1.05,
                  fontWeight: 700,
                  fontFamily: 'var(--font-display, sans-serif)',
                  letterSpacing: '-0.03em',
                  marginBottom: '0.5rem',
                  color: '#111',
                }}
              >
                The AI Platform
                <br />
                India Builds On
              </h2>
            </div>
            <div style={{ position: 'relative' }}>
              <div style={{ ...GLOW, left: '-15%' }} aria-hidden="true" />
              <div style={{ ...GLOW, right: '-15%' }} aria-hidden="true" />
              <HeroDashboardPreview />
            </div>
          </div>
        </section>

        <section
          id="features"
          className="section card-page smd-anchor"
          style={stack(3)}
          aria-labelledby="features-heading"
        >
          <div className="container">
            <div style={{ marginBottom: '3rem' }}>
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

        <section
          id="vision"
          className="section card-page smd-anchor"
          style={stack(4, { overflow: 'hidden', position: 'relative' })}
          aria-labelledby="vision-heading"
        >
          <div className="container">
            <div className="grid-section smd-split">
              <div className="smd-preview-frame" style={PREVIEW_FRAME}>
                <div style={PREVIEW_INNER}>
                  <VisionPreview />
                </div>
              </div>
              <div className="grid-content">
                <span className="section-number">01</span>
                <h2
                  id="vision-heading"
                  style={{
                    fontSize: 'clamp(2.5rem, 3.5vw, 3rem)',
                    lineHeight: 1.1,
                    marginBottom: '2.5rem',
                    fontWeight: 600,
                  }}
                >
                  The vision: Transparency &amp; Action
                </h2>
                <PointList>
                  <Point title="Hyperlocal Resolution">
                    Our platform brings citizens and authorities closer to resolve problems efficiently.
                  </Point>
                  <Point title="Rebuilding Trust">
                    Fragmented reporting and untracked issues lead to public distrust. We fix that.
                  </Point>
                  <Point title="Accountable Action">
                    By combining gamification and AI categorization, Samadhan transforms complaints into community
                    action.
                  </Point>
                </PointList>
                <a href="/signup" className="btn-hero-dark" style={CTA}>
                  Explore Vision
                </a>
              </div>
            </div>
          </div>
        </section>

        <section
          id="gamification"
          className="section card-page smd-anchor"
          style={stack(5, { overflow: 'hidden', position: 'relative' })}
          aria-labelledby="gamification-heading"
        >
          <div className="container">
            <div className="grid-section smd-split">
              <div className="grid-content">
                <span className="section-number">02</span>
                <h2
                  id="gamification-heading"
                  style={{
                    fontSize: 'clamp(2.5rem, 3.5vw, 3rem)',
                    lineHeight: 1.1,
                    marginBottom: '2.5rem',
                    fontWeight: 600,
                  }}
                >
                  Gamification &amp; Tracking
                </h2>
                <PointList>
                  <Point title="Rewarding Participation">
                    Earn reputation points, badges, and recognition for valid reports and successful verifications.
                  </Point>
                  <Point title="Transparent Tracking">
                    A real-time transparent window into issue resolution progress from reporting to fixing.
                  </Point>
                  <Point title="Community Leaderboards">
                    Compete alongside neighbors to become a top civic guardian and track your community&apos;s overall
                    impact.
                  </Point>
                </PointList>
                <a href="/signup" className="btn-hero-dark" style={CTA}>
                  Join the Movement
                </a>
              </div>
              <div className="smd-preview-frame" style={PREVIEW_FRAME}>
                <div style={PREVIEW_INNER}>
                  <GamificationPreview />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          id="voices"
          className="section card-page smd-anchor"
          style={stack(6, { background: 'var(--color-bg)', padding: 0 })}
          aria-labelledby="testimonials-heading"
        >
          <div className="testimonials-section">
            <h2 id="testimonials-heading" className="testimonials-title">
              What citizens are saying
            </h2>
            <div className="testimonials-grid">
              {TESTIMONIALS.map((item) => (
                <figure key={item.name} className="testimonial-card" style={{ margin: 0 }}>
                  <div className="testimonial-avatar smd-initials" aria-hidden="true">
                    {initials(item.name)}
                  </div>
                  <blockquote className="testimonial-text" style={{ margin: 0 }}>
                    &ldquo;{item.text}&rdquo;
                  </blockquote>
                  <figcaption className="testimonial-author">
                    {item.name}, {item.city}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        <section
          id="join"
          className="section card-page join-now-page smd-anchor"
          style={stack(7)}
          aria-label="Join Samadhan"
        >
          <div className="container" style={{ height: '100%' }}>
            <JoinNow />
          </div>
        </section>

        <Footer />
        <CookieBanner />
      </main>
    </>
  );
}
