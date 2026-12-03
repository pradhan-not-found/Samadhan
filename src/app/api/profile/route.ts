import { updateProfile } from '@/application/use-cases/account-commands';
import { apiHandler, parseBody, publicProfile, requireActor } from '@/infrastructure/http/api-handler';
import { ProfileUpdateSchema } from '@/shared/validation/report-schemas';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export const PUT = apiHandler(
  { auth: 'user', stage: 'profile.update', rateLimited: true },
  async ({ request, services, actor }) => {
    const update = await parseBody(request, ProfileUpdateSchema);
    const clean = Object.fromEntries(Object.entries(update).filter(([, value]) => value !== undefined));
    const profile = await updateProfile(requireActor(actor), clean, services.accounts);
    return { user: publicProfile(profile) };
  },
);
