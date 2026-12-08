import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { citizenEmail, officerContext, signUp } from './helpers';

// Playwright runs from the project root.
const AXE_SOURCE = readFileSync(join(process.cwd(), 'node_modules', 'axe-core', 'axe.min.js'), 'utf8');
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

interface Violation {
  readonly id: string;
  readonly impact: string | null;
  readonly help: string;
  readonly nodes: readonly { readonly target: readonly string[] }[];
}

/**
 * Runs axe-core in the page and returns serious and critical WCAG 2.2 AA violations.
 * The landing nav floats over the hero's background image, which axe cannot see through,
 * so it reports white-on-page-background there; that one check is excluded for the nav only.
 */
async function seriousViolations(page: Page): Promise<string[]> {
  await page.waitForLoadState('networkidle');
  await page.addScriptTag({ content: AXE_SOURCE });
  const violations = await page.evaluate(async (tags) => {
    const axe = (window as unknown as { axe: { run: (...args: unknown[]) => Promise<{ violations: Violation[] }> } })
      .axe;
    const result = await axe.run({ exclude: [['nav.navbar-flat']] }, { runOnly: { type: 'tag', values: tags } });
    if (!document.querySelector('nav.navbar-flat')) {
      return result.violations;
    }
    const nav = await axe.run(
      { include: [['nav.navbar-flat']] },
      { runOnly: { type: 'tag', values: tags }, rules: { 'color-contrast': { enabled: false } } },
    );
    return [...result.violations, ...nav.violations];
  }, WCAG_TAGS);
  return violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => `${v.id}: ${v.help} → ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
}

const PUBLIC_PAGES = ['/', '/login', '/signup', '/contact', '/privacy', '/terms', '/no-such-page'];

for (const path of PUBLIC_PAGES) {
  test(`public page ${path} has no serious accessibility violations`, async ({ page }) => {
    await page.goto(path);
    expect(await seriousViolations(page)).toEqual([]);
  });
}

test('every citizen dashboard tab is accessible', async ({ page, baseURL }) => {
  const origin = baseURL ?? '';
  await signUp(page.context().request, origin, { email: citizenEmail(), name: 'Asha Verma', role: 'citizen' });
  await page.context().request.post('/api/reports', {
    headers: { Origin: origin },
    data: { text: 'Streetlight broken on 4th Cross for a week', location: 'Ward 3' },
  });
  for (const tab of ['my-reports', 'track-report', 'impact-score', 'leaderboard', 'profile']) {
    await page.goto(`/dashboard?tab=${tab}`);
    expect(await seriousViolations(page), tab).toEqual([]);
  }
});

test('every officer dashboard tab is accessible', async ({ browser, baseURL }) => {
  const officer = await officerContext(browser, baseURL ?? '');
  const page = await officer.newPage();
  for (const tab of ['analytics', 'incoming-issues', 'issue-categorization', 'auto-routing', 'image-analysis']) {
    await page.goto(`/dashboard?tab=${tab}`);
    expect(await seriousViolations(page), tab).toEqual([]);
  }
  await officer.close();
});

test('the site can be used with the keyboard alone', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skipLink = page.getByRole('link', { name: /skip to (main )?content/i });
  await expect(skipLink).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main-content')).toBeVisible();
});
