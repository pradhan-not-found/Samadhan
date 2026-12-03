'use client';

import { useEffect } from 'react';
import { LogoMark } from '@/ui/brand/Logo';

/** App-wide error boundary: a calm message and a retry, never internal details. */
export default function AppError({ error, retry }: { readonly error: unknown; readonly retry: () => void }) {
  useEffect(() => {
    const digest = error instanceof Error && 'digest' in error ? String(error.digest) : undefined;
    console.error('Unhandled UI error', digest ?? '');
  }, [error]);

  return (
    <main id="main-content" className="smd-error-page">
      <LogoMark size={40} />
      <h1>Something went wrong</h1>
      <p>This page could not be shown. Your reports and account are safe.</p>
      <button type="button" onClick={retry} className="smd-error-retry">
        Try again
      </button>
    </main>
  );
}
