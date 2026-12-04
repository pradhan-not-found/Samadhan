import type { Metadata, Viewport } from 'next';
import { headers } from 'next/headers';
import type { ReactNode } from 'react';
import '@/styles/index.css';
import '@/styles/App.css';
import '@/styles/FeatureCard.css';
import '@/styles/JoinNow.css';
import '@/styles/DashboardUI.css';
import '@/styles/Dashboard.css';
import '@/styles/AuthPage.css';
import '@/styles/CreateAccount.css';
import '@/styles/samadhan-extensions.css';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://samadhan-in.vercel.app';
const DESCRIPTION =
  'Samadhan turns messy civic reports (text, voice, photos, Hinglish or Bengali) into verified, routed, life-saving action plans with Gemini, deterministic safety rules and human review.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: 'Samadhan | AI civic issue triage for India', template: '%s | Samadhan' },
  description: DESCRIPTION,
  applicationName: 'Samadhan',
  keywords: ['civic tech', 'Gemini', 'grievance redressal', 'India', 'emergency triage', 'smart city'],
  openGraph: { title: 'Samadhan', description: DESCRIPTION, type: 'website', locale: 'en_IN' },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#FAFAFA',
};

const JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'Samadhan',
  applicationCategory: 'GovernmentApplication',
  operatingSystem: 'Web',
  description: DESCRIPTION,
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
};

/** Reading the request headers renders every page per request, so each one gets its own CSP nonce. */
export default async function RootLayout({ children }: { readonly children: ReactNode }) {
  const nonce = (await headers()).get('x-nonce') ?? undefined;
  return (
    <html lang="en-IN" suppressHydrationWarning>
      <body>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        {children}
        <script
          type="application/ld+json"
          nonce={nonce}
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
        />
      </body>
    </html>
  );
}
