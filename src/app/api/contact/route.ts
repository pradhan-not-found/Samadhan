import { apiHandler, parseBody } from '@/infrastructure/http/api-handler';
import { logEvent } from '@/shared/logging/logger';
import { ContactSchema } from '@/shared/validation/report-schemas';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Accepts a contact message. Only metadata is logged; the PII-redacting logger never stores the body. */
export const POST = apiHandler(
  { auth: 'public', stage: 'contact', rateLimited: true },
  async ({ request, requestId }) => {
    const message = await parseBody(request, ContactSchema);
    logEvent('info', 'Contact message received', {
      requestId,
      stage: 'contact',
      meta: { length: message.message.length },
    });
    return { ok: true, reference: requestId.slice(0, 8).toUpperCase() };
  },
);
