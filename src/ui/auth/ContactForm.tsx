'use client';

import Link from 'next/link';
import { useState, type SyntheticEvent } from 'react';
import { apiFetch, errorMessage } from '../lib/api-client';
import { AuthVisual, FormAlert } from './AuthVisual';

export function ContactForm() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [state, setState] = useState<
    { kind: 'idle' | 'sending' } | { kind: 'sent'; reference: string } | { kind: 'error'; text: string }
  >({ kind: 'idle' });

  const submit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    setState({ kind: 'sending' });
    try {
      const result = await apiFetch<{ reference: string }>('/api/contact', 'POST', { name, email, message });
      setState({ kind: 'sent', reference: result.reference });
      setName('');
      setEmail('');
      setMessage('');
    } catch (caught) {
      setState({ kind: 'error', text: errorMessage(caught) });
    }
  };

  return (
    <div className="auth-split-layout">
      <AuthVisual
        heading="Get in Touch with Us"
        body="We're here to help you resolve issues faster. Contact our support team for any queries regarding the Samadhan platform."
      />
      <main id="main-content" className="auth-split-form-container">
        <div className="auth-card">
          <Link href="/" className="auth-back-btn">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            Back to home
          </Link>
          <h1 className="auth-title">Contact Support</h1>
          <p className="auth-subtitle">Fill out the form below and we&apos;ll get back to you shortly.</p>
          {state.kind === 'sent' && (
            <FormAlert tone="success">Message sent. Your reference is {state.reference}.</FormAlert>
          )}
          {state.kind === 'error' && <FormAlert tone="error">{state.text}</FormAlert>}
          <p style={{ fontSize: '0.8rem', color: '#6b7280', marginBottom: '1rem' }}>
            In an emergency do not use this form. Call <a href="tel:112">112</a>.
          </p>
          <form className="auth-form" onSubmit={(event) => void submit(event)}>
            <div className="auth-input-group">
              <label htmlFor="contact-name" className="sr-only">
                Full Name
              </label>
              <input
                id="contact-name"
                type="text"
                autoComplete="name"
                className="auth-input"
                placeholder="Full Name"
                value={name}
                onChange={(event) => {
                  setName(event.target.value);
                }}
                minLength={2}
                maxLength={80}
                required
              />
            </div>
            <div className="auth-input-group">
              <label htmlFor="contact-email" className="sr-only">
                Email address
              </label>
              <input
                id="contact-email"
                type="email"
                autoComplete="email"
                className="auth-input"
                placeholder="Email address"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                }}
                required
              />
            </div>
            <div className="auth-input-group">
              <label htmlFor="contact-message" className="sr-only">
                Your Message
              </label>
              <textarea
                id="contact-message"
                className="auth-input"
                placeholder="Your Message"
                rows={5}
                style={{ resize: 'none', paddingTop: '0.8rem' }}
                value={message}
                onChange={(event) => {
                  setMessage(event.target.value);
                }}
                minLength={10}
                maxLength={2000}
                required
              />
            </div>
            <button type="submit" className="auth-submit-btn" disabled={state.kind === 'sending'}>
              {state.kind === 'sending' ? 'Sending…' : 'Send Message'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
