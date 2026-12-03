import { resolveTicket } from '@/application/use-cases/report-commands';
import { apiHandler, requireActor } from '@/infrastructure/http/api-handler';
import { TicketIdSchema } from '@/shared/validation/report-schemas';
import { ticketParam } from '../../ticket-param';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export const POST = apiHandler({ auth: 'admin', stage: 'reports.resolve' }, async ({ actor, services, params }) => ({
  report: await resolveTicket(ticketParam(params, TicketIdSchema), requireActor(actor), services.reportDeps, services.now),
}));
