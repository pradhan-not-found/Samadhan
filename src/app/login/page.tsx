import type { Metadata } from 'next';
import { LoginForm } from '@/ui/auth/LoginForm';

export const metadata: Metadata = {
  title: 'Sign in',
  description: 'Sign in to report and track civic issues on Samadhan.',
};

export default function LoginPage() {
  return <LoginForm />;
}
