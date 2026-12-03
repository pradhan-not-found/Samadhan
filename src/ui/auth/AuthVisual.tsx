import Link from 'next/link';
import { LogoMark } from '../brand/Logo';

/** Left visual pane shared by sign-in and contact (original AuthPage layout). */
export function AuthVisual({
  prefix = 'auth',
  heading,
  body,
}: {
  readonly prefix?: 'auth' | 'ca';
  readonly heading: React.ReactNode;
  readonly body: string;
}) {
  return (
    <div className={`${prefix}-split-visual`}>
      <Link href="/" className={`${prefix}-visual-logo`} style={{ textDecoration: 'none' }}>
        <LogoMark size={32} style={{ color: '#fff' }} />
        Samadhan
      </Link>
      <div className={`${prefix}-visual-content`}>
        <h2>{heading}</h2>
        <p>{body}</p>
      </div>
    </div>
  );
}

export function FormAlert({
  tone,
  children,
}: {
  readonly tone: 'error' | 'success';
  readonly children: React.ReactNode;
}) {
  const colors =
    tone === 'error' ? { background: '#fee2e2', color: '#b91c1c' } : { background: '#dcfce7', color: '#166534' };
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      style={{
        padding: '0.75rem',
        marginBottom: '1rem',
        borderRadius: '6px',
        fontSize: '0.85rem',
        fontWeight: 500,
        ...colors,
      }}
    >
      {children}
    </div>
  );
}

export const VISUAL_HEADING = (
  <>
    Building a better India,
    <br />
    block by block.
  </>
);
export const VISUAL_BODY =
  'Join the movement to transform public infrastructure through crowdsourced civic reporting and transparent AI tracking.';
