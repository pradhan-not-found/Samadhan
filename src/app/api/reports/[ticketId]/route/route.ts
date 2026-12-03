import { routeTicket } from '@/application/use-cases/report-commands';
import { apiHandler, requireActor } from '@/infrastructure/http/api-handler';
import { TicketIdSchema } from '@/shared/validation/report-schemas';
import { ticketParam } from '../../ticket-param';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Dispatches an approved ticket to the department chosen by the deterministic routing table. */
export const POST = apiHandler({ auth: 'admin', stage: 'reports.route' }, async ({ actor, services, params }) => ({
  report: await routeTicket(ticketParam(params, TicketIdSchema), requireActor(actor), services.reportDeps, services.now),
}));
