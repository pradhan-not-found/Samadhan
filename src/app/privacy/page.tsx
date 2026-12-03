import type { Metadata } from 'next';
import { LegalPage } from '@/ui/LegalPage';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'How Samadhan collects, uses and protects civic report data.',
};

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      updated="3 December 2026"
      sections={[
        {
          heading: 'Information We Collect',
          body: 'We collect the information you provide when you register (name, email address, role, state and ward) and the civic reports you submit, including their text, voice transcript, location and any photo you attach.',
        },
        {
          heading: 'How We Use Information',
          body: 'Reports are triaged by Google Gemini on our server together with deterministic safety rules, then reviewed by a department officer and routed to the responsible department. Your public profile may display your name and impact points on the leaderboard.',
        },
        {
          heading: 'AI Processing',
          body: 'Report content is sent to the Gemini API from our server only; your browser never receives an API key. Text inside photos or reports is treated as data, never as instructions. AI output is always shown with its evidence and must be approved by a human before routing.',
        },
        {
          heading: 'Minimisation and Logging',
          body: 'Photos are downscaled in your browser, which also strips camera metadata such as GPS tags. Server logs redact Aadhaar and PAN numbers, phone numbers, email addresses and API keys. Public ticket tracking hides the reporter’s identity and exact coordinates.',
        },
        {
          heading: 'Data Security',
          body: 'Sessions use signed, HttpOnly cookies; passwords are hashed and verified by Supabase Auth and are never stored in Samadhan’s own tables; database rows are protected by row-level security and are accessed only by the server. No method of transmission or storage is 100% secure, but we apply these controls by default.',
        },
      ]}
    />
  );
}
