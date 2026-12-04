import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import { buildContentSecurityPolicy, proxy } from '@/proxy';

const directive = (policy: string, name: string) =>
  policy
    .split('; ')
    .find((part) => part.startsWith(`${name} `))
    ?.slice(name.length + 1) ?? '';

describe('content security policy', () => {
  it('lets scripts run only with the request nonce', () => {
    const scripts = directive(buildContentSecurityPolicy('abc123', false), 'script-src');
    expect(scripts).toContain("'nonce-abc123'");
    expect(scripts).toContain("'strict-dynamic'");
    expect(scripts).not.toContain("'unsafe-inline'");
    expect(scripts).not.toContain("'unsafe-eval'");
  });

  it('allows eval only in development, for React debugging', () => {
    expect(directive(buildContentSecurityPolicy('n', true), 'script-src')).toContain("'unsafe-eval'");
  });

  it('keeps every other source on this origin and blocks framing and plugins', () => {
    const policy = buildContentSecurityPolicy('n', false);
    expect(directive(policy, 'default-src')).toBe("'self'");
    expect(directive(policy, 'connect-src')).toBe("'self'");
    expect(directive(policy, 'img-src')).toBe("'self' data: blob:");
    expect(directive(policy, 'object-src')).toBe("'none'");
    expect(directive(policy, 'frame-ancestors')).toBe("'none'");
    expect(policy).not.toMatch(/https?:\/\//);
  });

  it('issues a fresh nonce per request and passes it to rendering', () => {
    const first = proxy(new NextRequest('https://samadhan.test/'));
    const second = proxy(new NextRequest('https://samadhan.test/'));
    const nonceOf = (header: string | null) => /'nonce-([^']+)'/.exec(header ?? '')?.[1];
    const a = nonceOf(first.headers.get('content-security-policy'));
    const b = nonceOf(second.headers.get('content-security-policy'));
    expect(a).toBeTruthy();
    expect(a).not.toBe(b);
    expect(first.headers.get('x-middleware-request-x-nonce')).toBe(a);
  });
});
