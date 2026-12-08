import Link from 'next/link';
import { LogoMark } from '../brand/Logo';
import { cx } from '../lib/cx';
import styles from './auth.module.css';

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
    <aside className={`${prefix}-split-visual`} aria-label="About Samadhan">
      <Link href="/" className={cx(`${prefix}-visual-logo`, styles.plainLink)}>
        <LogoMark size={32} className={styles.whiteMark} />
        Samadhan
      </Link>
      <div className={`${prefix}-visual-content`}>
        <h2>{heading}</h2>
        <p>{body}</p>
      </div>
    </aside>
  );
}

export function FormAlert({
  tone,
  children,
}: {
  readonly tone: 'error' | 'success';
  readonly children: React.ReactNode;
}) {
  const toneClass = tone === 'error' ? styles.alertError : styles.alertSuccess;
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={cx(styles.alert, toneClass)}>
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
