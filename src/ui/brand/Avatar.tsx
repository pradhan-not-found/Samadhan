import { useId } from 'react';

/**
 * Recreations of the original "white sky, colour wave" avatar artwork (grad-blue/green/red.png)
 * as tiny inline SVGs: a white disc with a soft, blurred wave of colour across the lower half.
 */
const PALETTES = [
  { light: '#8ab4f8', deep: '#1a73e8' }, // blue
  { light: '#8ee3a5', deep: '#2fc95a' }, // green
  { light: '#ff9a94', deep: '#ff3b30' }, // red
] as const;

/** Same deterministic string hash as the original `getDefaultAvatar`, so people keep their colour. */
export function avatarPalette(seed: string): (typeof PALETTES)[number] {
  let hash = 0;
  for (let index = 0; index < seed.length; index++) {
    hash = seed.charCodeAt(index) + ((hash << 5) - hash);
  }
  return PALETTES[Math.abs(hash) % PALETTES.length] ?? PALETTES[0];
}

/** Decorative avatar; the person's name is always rendered as text next to it. */
export function Avatar({
  seed,
  size = 32,
  style,
}: {
  readonly seed: string;
  readonly size?: number;
  readonly style?: React.CSSProperties;
}) {
  const id = useId().replace(/:/g, '');
  const { light, deep } = avatarPalette(seed || 'User');
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      aria-hidden="true"
      style={{ display: 'block', flexShrink: 0, borderRadius: '50%', ...style }}
    >
      <defs>
        <clipPath id={`${id}-clip`}>
          <circle cx="50" cy="50" r="50" />
        </clipPath>
        <filter id={`${id}-soft`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="5" />
        </filter>
      </defs>
      <g clipPath={`url(#${id}-clip)`}>
        <rect width="100" height="100" fill="#fbfdff" />
        <path
          filter={`url(#${id}-soft)`}
          fill={light}
          d="M-10 34 C 8 26, 20 40, 34 42 S 52 26, 64 34 S 86 48, 110 30 L 110 110 L -10 110 Z"
        />
        <path
          filter={`url(#${id}-soft)`}
          fill={deep}
          d="M-10 58 C 6 50, 18 64, 32 70 S 52 58, 66 64 S 88 74, 110 56 L 110 110 L -10 110 Z"
        />
      </g>
    </svg>
  );
}

/** The glassy ring used around avatars throughout the original dashboard. */
export function AvatarCircle({
  seed,
  size = 32,
  padding = 3,
}: {
  readonly seed: string;
  readonly size?: number;
  readonly padding?: number;
}) {
  return (
    <div
      style={{
        padding: `${padding}px`,
        background: 'rgba(255,255,255,0.15)',
        backdropFilter: 'blur(10px)',
        border: '1px solid rgba(255,255,255,0.4)',
        boxShadow: '0 4px 15px rgba(0,0,0,0.1), inset 0 0 10px rgba(255,255,255,0.3)',
        borderRadius: '50%',
        display: 'inline-flex',
        flexShrink: 0,
      }}
    >
      <Avatar seed={seed} size={size} />
    </div>
  );
}
