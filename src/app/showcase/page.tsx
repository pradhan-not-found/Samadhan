/* eslint-disable @next/next/no-img-element -- small static badge, sized by CSS */
import type { Metadata } from 'next';
import { GeminiMark } from '@/ui/brand/GeminiMark';
import { LogoMark } from '@/ui/brand/Logo';
import { SparkleGradientDefs } from '@/ui/landing/FeaturePoints';
import { ShowcaseStage } from '@/ui/landing/ShowcaseStage';
import { STAGE_VARIANTS, type StageVariant } from '@/ui/landing/stage-variants';

export const metadata: Metadata = {
  title: 'Showcase',
  description: 'Samadhan at a glance: Gemini-powered civic issue triage for India.',
  robots: { index: false, follow: false },
};

const EVENT = 'PromptWars × Hoollow 1.0';
const CAPABILITIES = ['Text, voice & photo', 'Gemini triage', 'Officer verified', 'Bring your own key'] as const;

function Star() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 2C12 7.52 16.48 12 22 12C16.48 12 12 16.48 12 22C12 16.48 7.52 12 2 12C7.52 12 12 7.52 12 2Z"
        fill="url(#sparkleGrad1)"
      />
    </svg>
  );
}

/** `?v=1|2|3` picks the layout: layered (default), solo, panels. */
function pickVariant(raw: string | string[] | undefined): StageVariant {
  const index = Number(Array.isArray(raw) ? raw[0] : raw) - 1;
  return STAGE_VARIANTS[index] ?? 'layered';
}

/** One landscape slide (16:9) for sharing the project, for example as a LinkedIn post image. */
export default async function ShowcasePage({
  searchParams,
}: {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const variant = pickVariant((await searchParams).v);
  return (
    <main id="main-content" className="smd-sc">
      <SparkleGradientDefs />
      <article className="smd-sc-canvas">
        <div className="smd-sc-copy">
          <div className="smd-sc-lockup">
            <span className="smd-sc-brand">
              <LogoMark size={34} />
              Samadhan
            </span>
            <span className="smd-sc-powered">
              <GeminiMark size={16} />
              Powered by Google Gemini
            </span>
          </div>

          <div>
            <h1>From a civic complaint to verified action.</h1>
            <p>Report in your own words. Gemini triages, rules route, an officer verifies.</p>
          </div>

          <ul className="smd-sc-caps">
            {CAPABILITIES.map((item) => (
              <li key={item}>
                <Star />
                {item}
              </li>
            ))}
          </ul>

          <div className="smd-sc-foot">
            <span className="smd-sc-event">
              <img src="/brand/h2s-logo.webp" alt="Hack2skill" width={68} height={26} />
              <span>{EVENT}</span>
            </span>
            <span className="smd-sc-url">samadhan-in.vercel.app</span>
          </div>
        </div>

        <ShowcaseStage variant={variant} />
      </article>
    </main>
  );
}
