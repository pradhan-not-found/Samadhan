import type { APIRequestContext, Browser, BrowserContext } from '@playwright/test';

export const PASSWORD = 'e2e-Pass-2026';
export const OFFICER_EMAIL = 'officer@e2e.test';

let counter = 0;

/** A fresh citizen email per call, so runs never collide in the shared in-memory store. */
export function citizenEmail(): string {
  counter += 1;
  return `citizen-${String(Date.now())}-${String(counter)}@e2e.test`;
}

/** Creates an account through the public sign-up API; the session cookie lands in `request`'s context. */
export async function signUp(
  request: APIRequestContext,
  baseURL: string,
  account: { email: string; name: string; role: 'citizen' | 'admin' },
): Promise<void> {
  const response = await request.post('/api/auth/signup', {
    headers: { Origin: baseURL },
    data: { ...account, password: PASSWORD, ward: 'Ward 12', stateRegion: 'Karnataka' },
  });
  // The officer account is shared by every spec in a run; a repeat sign-up signs in instead.
  if (response.status() === 409) {
    await request.post('/api/auth/login', {
      headers: { Origin: baseURL },
      data: { email: account.email, password: PASSWORD },
    });
    return;
  }
  if (!response.ok()) {
    throw new Error(`Sign-up failed with HTTP ${String(response.status())}`);
  }
}

/** A signed-in department officer in a browser context of its own. */
export async function officerContext(browser: Browser, baseURL: string): Promise<BrowserContext> {
  const context = await browser.newContext({ baseURL });
  await signUp(context.request, baseURL, { email: OFFICER_EMAIL, name: 'Officer Rao', role: 'admin' });
  return context;
}
