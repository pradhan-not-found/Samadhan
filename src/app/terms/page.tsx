import type { Metadata } from 'next';
import { LegalPage } from '@/ui/LegalPage';

export const metadata: Metadata = {
  title: 'Terms of Service',
  description: 'Terms for using the Samadhan civic reporting platform.',
};

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      updated="3 December 2026"
      sections={[
        {
          heading: 'Agreement to Terms',
          body: 'By accessing or using the Samadhan platform, you agree to be bound by these Terms of Service. If you disagree with any part of the terms, you may not access the service.',
        },
        {
          heading: 'Use of Platform',
          body: 'You agree to use Samadhan only for lawful purposes and in a way that does not infringe the rights of, restrict or inhibit anyone else’s use of the platform. You are responsible for ensuring that reports you submit are accurate and truthful to the best of your knowledge.',
        },
        {
          heading: 'Not an Emergency Service',
          body: 'Samadhan highlights emergency helplines when a report looks life-threatening, but it does not dispatch emergency services. If anyone is in danger, call 112 (national emergency), 108 (ambulance) or 101 (fire) immediately.',
        },
        {
          heading: 'AI-Assisted Decisions',
          body: 'Categories, severity and recommended actions are generated with AI assistance and verified by deterministic rules and a human officer. They are guidance, not a guarantee of outcome or timeline.',
        },
        {
          heading: 'User Accounts',
          body: 'When you create an account you must provide accurate, complete and current information. Department administrator accounts require an invite code issued by the operating authority.',
        },
      ]}
    />
  );
}
