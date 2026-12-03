import { trackReport } from '@/application/use-cases/report-queries';
import { apiHandler } from '@/infrastructure/http/api-handler';
import { TicketIdSchema } from '@/shared/validation/report-schemas';
import { ticketParam } from '../ticket-param';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Public tracking: anyone with the ticket ID sees progress; reporter identity is redacted unless owner/admin. */
export const GET = apiHandler({ auth: 'optional', stage: 'reports.track' }, async ({ actor, services, params }) => ({
  report: await trackReport(ticketParam(params, TicketIdSchema), actor, services.reports),
}));
