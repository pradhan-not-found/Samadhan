/* eslint-disable @next/next/no-img-element -- static decorative assets, sized by the original CSS */
import type { CSSProperties, ReactNode } from 'react';
import { CookieBanner } from '@/ui/landing/CookieBanner';
import { FEATURES, FeatureCard } from '@/ui/landing/FeatureCard';
import { Footer } from '@/ui/landing/Footer';
import { HeroDashboardPreview } from '@/ui/landing/HeroDashboardPreview';
import { JoinNow } from '@/ui/landing/JoinNow';
import { LandingNav } from '@/ui/landing/LandingNav';
import { Point, PointList, SparkleGradientDefs } from '@/ui/landing/FeaturePoints';
import type { PreviewTab } from '@/ui/landing/HeroDashboardPreview';
import { ShowcaseWindow } from '@/ui/landing/ShowcaseWindow';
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

interface ShowcaseProps {
  readonly id: string;
  readonly number: string;
  readonly title: string;
  readonly tab: PreviewTab;
  readonly windowTitle: string;
  readonly reverse?: boolean;
  readonly children: ReactNode;
}

/** Numbered feature section: sparkle points beside a real dashboard screen. */
function Showcase({ id, number, title, tab, windowTitle, reverse = false, children }: ShowcaseProps) {
  const text = (
    <div className="smd-showcase-text">
      <span className="section-number">{number}</span>
      <h2 id={`${id}-heading`}>{title}</h2>
      <PointList>{children}</PointList>
    </div>
  );
  const screen = <ShowcaseWindow tab={tab} title={windowTitle} />;
  return (
    <section id={id} className="section card-page smd-anchor" aria-labelledby={`${id}-heading`}>
      <div className={`container smd-showcase ${reverse ? 'smd-showcase--reverse' : ''}`}>
        {reverse ? screen : text}
        {reverse ? text : screen}
      </div>
    </section>
  );
}

export default function LandingPage() {
  return (
    <>
      <SparkleGradientDefs />
      <LandingNav />

      <main id="main-content" className="main-wrapper">
        <section
          id="top"
          className="hero card-page smd-hero-dusk"
          style={stack(1, {
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            paddingBottom: 0,
          })}
        >
          <div className="smd-hero-arcs" aria-hidden="true" />
          <div className="smd-hero-grain" aria-hidden="true" />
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
                Report a civic problem by text, voice or photo, in your own language. Gemini triages it, safety rules
                route it to the right department, and an officer verifies it before action.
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
                Built for India&apos;s public service ecosystem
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

        <Showcase
          id="vision"
          number="01"
          title="The vision: Transparency & Action"
          tab="my-reports"
          windowTitle="My Reports"
        >
          <Point title="Hyperlocal Resolution">
            Our platform brings citizens and authorities closer to resolve problems efficiently.
          </Point>
          <Point title="Rebuilding Trust">
            Fragmented reporting and untracked issues lead to public distrust. We fix that.
          </Point>
          <Point title="Accountable Action">
            By combining gamification and AI categorization, Samadhan transforms complaints into community action.
          </Point>
        </Showcase>

        <Showcase
          id="gamification"
          number="02"
          title="Gamification & Tracking"
          tab="leaderboard"
          windowTitle="City Leaderboard"
          reverse
        >
          <Point title="Rewarding Participation">
            Earn reputation points, badges, and recognition for valid reports and successful verifications.
          </Point>
          <Point title="Transparent Tracking">
            A real-time transparent window into issue resolution progress from reporting to fixing.
          </Point>
          <Point title="Community Leaderboards">
            Compete alongside neighbors to become a top civic guardian and track your community&apos;s overall impact.
          </Point>
        </Showcase>

        <Showcase id="tracking" number="03" title="Live Status & Safety" tab="track-report" windowTitle="Track Report">
          <Point title="Every Step Visible">
            Tickets move from triage to approval, routing and resolution, and every change is shown as it happens.
          </Point>
          <Point title="Emergencies First">
            Life-threatening reports surface 112 and the right national helpline before anything else.
          </Point>
          <Point title="Verified Evidence">
            Each plan separates what was reported from what an officer verified, so decisions rest on facts.
          </Point>
        </Showcase>

        <Showcase
          id="your-gemini"
          number="04"
          title="Your Gemini, Your Control"
          tab="my-profile"
          windowTitle="My Profile"
          reverse
        >
          <Point title="Bring Your Own Key">
            Add a personal Gemini API key. It is verified with Google, then stored encrypted with AES-256-GCM.
          </Point>
          <Point title="Every Call Metered">
            See the tokens, latency and outcome of each AI request made on your behalf.
          </Point>
          <Point title="Private by Design">
            Keys are write-only and never shown again; only their last four characters appear.
          </Point>
        </Showcase>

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
