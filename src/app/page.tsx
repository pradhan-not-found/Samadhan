import { CookieBanner } from '@/ui/landing/CookieBanner';
import { Footer } from '@/ui/landing/Footer';
import { LandingNav } from '@/ui/landing/LandingNav';
import { Point, SparkleGradientDefs } from '@/ui/landing/FeaturePoints';
import { HeroSection } from './_landing/HeroSection';
import { FeaturesSection, PlatformSection } from './_landing/PlatformSection';
import { Showcase } from './_landing/Showcase';
import { JoinSection, TestimonialsSection } from './_landing/TestimonialsSection';

export default function LandingPage() {
  return (
    <>
      <SparkleGradientDefs />
      <LandingNav />

      <main id="main-content" className="main-wrapper">
        <HeroSection />
        <PlatformSection />
        <FeaturesSection />
        <Showcase id="vision" number="01" title="The vision: Transparency & Action" tab="my-reports">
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

        <Showcase id="gamification" number="02" title="Gamification & Tracking" tab="leaderboard" reverse>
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

        <Showcase id="tracking" number="03" title="Live Status & Safety" tab="track-report">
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

        <Showcase id="your-gemini" number="04" title="Your Gemini, Your Control" tab="my-profile" reverse>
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

        <TestimonialsSection />
        <JoinSection />

        <Footer />
        <CookieBanner />
      </main>
    </>
  );
}
