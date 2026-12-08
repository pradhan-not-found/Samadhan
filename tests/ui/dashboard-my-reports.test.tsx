// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MyReportsView } from '@/ui/dashboard/MyReportsView';
import { apiError, deferred, json, plan, renderInDashboard, report, sentBody, stubApi } from './support';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

function submissions() {
  return screen.getByRole('heading', { name: /My Submissions/ }).parentElement as HTMLElement;
}

describe('MyReportsView: submissions list', () => {
  it('shows a busy list while loading, then an empty state (not an error) when there are no reports', async () => {
    const pending = deferred<Response>();
    stubApi({ 'GET /api/reports': () => pending.promise });
    renderInDashboard(<MyReportsView />);

    expect(within(submissions()).getByRole('list')).toHaveAttribute('aria-busy', 'true');
    expect(screen.queryByText('No reports yet')).not.toBeInTheDocument();

    pending.resolve(json({ reports: [] }));

    expect(await screen.findByText('No reports yet')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /My Submissions.*0 reports/ })).toBeInTheDocument();
  });

  it('shows the error instead of the empty state when the reports cannot be loaded', async () => {
    stubApi({ 'GET /api/reports': () => apiError('Could not load reports.', 'Try again shortly.', 500) });
    renderInDashboard(<MyReportsView />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load reports. Try again shortly.');
    expect(screen.queryByText('No reports yet')).not.toBeInTheDocument();
  });

  it('lists each ticket with its id and status and counts them in the stat cards', async () => {
    stubApi({
      'GET /api/reports': () =>
        json({
          reports: [
            report({ ticketId: 'SMD-AAAA1111', status: 'RESOLVED' }),
            report({ ticketId: 'SMD-BBBB2222', status: 'ROUTED' }),
          ],
        }),
    });
    renderInDashboard(<MyReportsView />);

    expect(await screen.findByText('#SMD-AAAA1111')).toBeInTheDocument();
    expect(screen.getByText('#SMD-BBBB2222')).toBeInTheDocument();
    expect(within(submissions()).getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByRole('heading', { name: /2 reports/ })).toBeInTheDocument();
    expect(screen.getByText('Total Submitted').previousElementSibling).toHaveTextContent('2');
  });

  it('shows the signed-in citizen’s ward in the header', async () => {
    stubApi({ 'GET /api/reports': () => json({ reports: [] }) });
    renderInDashboard(<MyReportsView />);
    expect(await screen.findByText('Ward 12, Karnataka')).toBeInTheDocument();
  });
});

describe('MyReportsView: report form', () => {
  it('asks for a description, voice input or photo when the form is submitted empty', async () => {
    const fetchMock = stubApi({ 'GET /api/reports': () => json({ reports: [] }) });
    const user = userEvent.setup();
    renderInDashboard(<MyReportsView />);
    await screen.findByText('No reports yet');

    await user.click(screen.getByRole('button', { name: 'Submit Report' }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Please enter a description, use voice input or upload a photo.',
    );
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('posts the description, then shows the triage result and adds the ticket to the list', async () => {
    const created = report({
      ticketId: 'SMD-NEW00001',
      plan: plan({ ticketId: 'SMD-NEW00001', summary: 'Water main burst on 5th Cross' }),
    });
    const pending = deferred<Response>();
    const fetchMock = stubApi({
      'GET /api/reports': () => json({ reports: [] }),
      'POST /api/reports': () => pending.promise,
    });
    const user = userEvent.setup();
    const { refreshSession } = renderInDashboard(<MyReportsView />);
    await screen.findByText('No reports yet');

    await user.type(screen.getByLabelText('Issue Description'), 'Water gushing from a burst pipe');
    await user.type(screen.getByLabelText('Location'), '5th Cross');
    await user.click(screen.getByRole('button', { name: 'Submit Report' }));

    expect(screen.getByRole('button', { name: 'Gemini is analyzing…' })).toBeDisabled();
    pending.resolve(json({ report: created }, 201));

    expect(await screen.findByRole('heading', { name: 'Water main burst on 5th Cross' })).toBeInTheDocument();
    expect(screen.getByText('Ticket SMD-NEW00001')).toBeInTheDocument();
    expect(screen.getByText('#SMD-NEW00001')).toBeInTheDocument();
    expect(screen.getByLabelText('Issue Description')).toHaveValue('');
    expect(refreshSession).toHaveBeenCalled();
    expect(sentBody(fetchMock, 'POST /api/reports')).toMatchObject({
      text: 'Water gushing from a burst pipe',
      location: '5th Cross',
      imageDataUrl: null,
    });
  });

  it('keeps the description and shows the server error when submission fails', async () => {
    stubApi({
      'GET /api/reports': () => json({ reports: [] }),
      'POST /api/reports': () => apiError('Daily report limit reached.', 'Try again tomorrow.', 429),
    });
    const user = userEvent.setup();
    renderInDashboard(<MyReportsView />);
    await screen.findByText('No reports yet');

    await user.type(screen.getByLabelText('Issue Description'), 'Garbage not collected');
    await user.click(screen.getByRole('button', { name: 'Submit Report' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Daily report limit reached. Try again tomorrow.');
    expect(screen.getByLabelText('Issue Description')).toHaveValue('Garbage not collected');
  });
});
