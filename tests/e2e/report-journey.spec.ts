import { expect, test } from '@playwright/test';
import { citizenEmail, officerContext, PASSWORD, signUp } from './helpers';

const TICKET = /SMD-[0-9A-F]{8}/;

test('a citizen report travels from submission to a verified resolution', async ({ page, browser, baseURL }) => {
  const origin = baseURL ?? '';
  const email = citizenEmail();
  await signUp(page.context().request, origin, { email, name: 'Asha Verma', role: 'citizen' });
  await page.context().clearCookies();

  // 1. The citizen signs in through the real form.
  await page.goto('/login');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign In' }).click();
  await expect(page).toHaveURL(/\/dashboard/);

  // 2. They describe the problem in their own words and submit it.
  await page.getByLabel('Issue Description').fill('Large pothole near the school gate, two scooters fell today');
  await page.getByLabel('Location', { exact: true }).fill('Ward 12, MG Road');
  await page.getByRole('button', { name: 'Submit Report' }).click();
  const ticketId = (await page.getByText(TICKET).first().textContent())?.match(TICKET)?.[0];
  expect(ticketId).toBeTruthy();
  const id = ticketId ?? '';

  // 3. An officer approves the AI triage, routes the ticket and closes it.
  const officer = await officerContext(browser, origin);
  const desk = await officer.newPage();
  await desk.goto('/dashboard?tab=issue-categorization');
  const picker = desk.locator('select').filter({ has: desk.locator(`option[value="${id}"]`) });
  if (await picker.count()) {
    await picker.first().selectOption(id);
  }
  await desk.getByRole('button', { name: 'Approve AI Triage' }).click();
  await expect(desk.getByRole('button', { name: 'Triage Approved' })).toBeVisible();

  await desk.goto('/dashboard?tab=auto-routing');
  await desk.getByRole('button', { name: `Route Ticket ${id}` }).click();
  const row = desk.getByRole('row').filter({ hasText: id });
  await row.getByRole('button', { name: 'Mark resolved' }).click();
  await expect(row.getByText('Resolved')).toBeVisible();
  await officer.close();

  // 4. The citizen sees the outcome when tracking the ticket.
  await page.goto('/dashboard?tab=track-report');
  await page.getByLabel('Ticket ID').fill(id.toLowerCase());
  await page.getByLabel('Ticket ID').press('Enter');
  await expect(page.getByRole('listitem').filter({ hasText: 'Resolved' })).toContainText('Closed');
});

test('an anonymous visitor cannot open the dashboard', async ({ page }) => {
  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/login/);
});
