// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TrackReportView } from '@/ui/dashboard/TrackReportView';
import { apiError, json, plan, report, stubApi } from './support';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('TrackReportView', () => {
  it('prompts for a ticket id before any search', () => {
    stubApi({});
    render(<TrackReportView />);
    expect(screen.getByText('Search for a ticket')).toBeInTheDocument();
  });

  it('looks up the ticket in upper case and shows its details and timeline', async () => {
    const found = report({
      ticketId: 'SMD-1A2B3C4D',
      status: 'ROUTED',
      reviewedBy: 'Officer Rao',
      routedTo: 'Public Works Department',
    });
    const fetchMock = stubApi({ 'GET /api/reports/SMD-1A2B3C4D': () => json({ report: found }) });
    const user = userEvent.setup();
    render(<TrackReportView />);

    await user.type(screen.getByLabelText('Ticket ID'), '  smd-1a2b3c4d ');
    await user.click(screen.getByRole('button', { name: 'Track Report' }));

    expect(await screen.findByText('Resolution Timeline')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Approved by Officer Rao')).toBeInTheDocument();
    expect(screen.getByText('Auto-Routed')).toHaveTextContent('Auto-Routed (completed)');
    expect(screen.getByText('Resolved')).toHaveTextContent('Resolved (pending)');
    expect(screen.queryByText('Search for a ticket')).not.toBeInTheDocument();
  });

  it('shows the not-found message when no ticket matches', async () => {
    stubApi({
      'GET /api/reports/SMD-MISSING0': () =>
        apiError('No ticket with that id.', 'Check the ticket ID and try again.', 404),
    });
    const user = userEvent.setup();
    render(<TrackReportView />);

    await user.type(screen.getByLabelText('Ticket ID'), 'SMD-MISSING0');
    await user.click(screen.getByRole('button', { name: 'Track Report' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No ticket with that id. Check the ticket ID and try again.',
    );
    expect(screen.queryByText('Resolution Timeline')).not.toBeInTheDocument();
  });

  it('does not search when the ticket id is blank', async () => {
    const fetchMock = stubApi({});
    const user = userEvent.setup();
    render(<TrackReportView />);

    await user.type(screen.getByLabelText('Ticket ID'), '   ');
    await user.click(screen.getByRole('button', { name: 'Track Report' }));

    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.getByText('Search for a ticket')).toBeInTheDocument();
  });

  it('raises the emergency banner for a life-threatening ticket', async () => {
    const urgent = report({
      ticketId: 'SMD-FIRE0001',
      plan: plan({
        ticketId: 'SMD-FIRE0001',
        lifeThreatening: true,
        emergencyContacts: [{ label: 'Fire', number: '101' }],
      }),
    });
    stubApi({ 'GET /api/reports/SMD-FIRE0001': () => json({ report: urgent }) });
    const user = userEvent.setup();
    render(<TrackReportView initialTicket="SMD-FIRE0001" />);

    await user.click(screen.getByRole('button', { name: 'Track Report' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Possible emergency');
    expect(screen.getByRole('link', { name: 'Fire · 101' })).toHaveAttribute('href', 'tel:101');
  });
});
