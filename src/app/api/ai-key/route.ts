import type { ApiKeyVault } from '@/application/ports/ai-usage';
import type { RuntimeServices } from '@/infrastructure/composition/service-factory';
import { apiHandler, parseBody, requireActor } from '@/infrastructure/http/api-handler';
import { AppError, invalidInput } from '@/shared/errors/app-error';
import { ApiKeySchema } from '@/shared/validation/report-schemas';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function vaultOf(services: RuntimeServices): ApiKeyVault {
  if (services.keyVault === null) {
    throw new AppError({
      code: 'PROVIDER_ERROR',
      httpStatus: 503,
      userMessage: 'Personal API keys are not enabled on this server.',
      recovery: 'Ask the administrator to set KEY_ENCRYPTION_SECRET.',
      retryable: false,
    });
  }
  return services.keyVault;
}

/** Key status only (configured, last four characters, last update). The key itself is never returned. */
export const GET = apiHandler({ auth: 'user', stage: 'ai-key.status' }, async ({ actor, services }) => ({
  enabled: services.keyVault !== null,
  key: services.keyVault ? await services.keyVault.status(requireActor(actor).id) : null,
}));

/** Verifies the key with Google, then stores it encrypted (AES-256-GCM) against the caller only. */
export const PUT = apiHandler(
  { auth: 'user', stage: 'ai-key.save', rateLimited: true },
  async ({ request, actor, services }) => {
    const vault = vaultOf(services);
    const { apiKey } = await parseBody(request, ApiKeySchema);
    if (!(await services.keyVerifier.verify(apiKey, request.signal))) {
      throw invalidInput(
        'Google rejected this API key.',
        'Copy the key again from Google AI Studio and make sure the Gemini API is enabled.',
      );
    }
    return { enabled: true, key: await vault.save(requireActor(actor).id, apiKey) };
  },
);

export const DELETE = apiHandler({ auth: 'user', stage: 'ai-key.remove' }, async ({ actor, services }) => {
  await vaultOf(services).remove(requireActor(actor).id);
  return { enabled: true, key: { configured: false, hint: null, updatedAt: null } };
});
