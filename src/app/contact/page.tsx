import type { Metadata } from 'next';
import { ContactForm } from '@/ui/auth/ContactForm';

export const metadata: Metadata = { title: 'Contact us', description: 'Contact the Samadhan support team.' };

export default function ContactPage() {
  return <ContactForm />;
}
