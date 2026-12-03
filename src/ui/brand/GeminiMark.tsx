import { useId } from 'react';

/** Four-point Gemini star, used only in the "Powered by Google Gemini" attribution. */
export function GeminiMark({ size = 20 }: { readonly size?: number }) {
  const gradientId = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={gradientId} x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#4796e3" />
          <stop offset="55%" stopColor="#9177c7" />
          <stop offset="100%" stopColor="#ca6673" />
        </linearGradient>
      </defs>
      <path
        d="M12 2C12 7.52 16.48 12 22 12C16.48 12 12 16.48 12 22C12 16.48 7.52 12 2 12C7.52 12 12 7.52 12 2Z"
        fill={`url(#${gradientId})`}
      />
    </svg>
  );
}
