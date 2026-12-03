import type { Metadata } from 'next';
import { SignupForm } from '@/ui/auth/SignupForm';

export const metadata: Metadata = {
  title: 'Create account',
  description: 'Create your Samadhan account to report and track civic issues.',
};

export default function SignupPage() {
  return <SignupForm />;
}
