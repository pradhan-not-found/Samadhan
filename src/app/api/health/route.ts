import { NextResponse } from 'next/server';
import { getRuntimeServices } from '@/infrastructure/composition/service-factory';
import { OFFLINE_MODEL_NAME } from '@/infrastructure/offline/offline-rules-extractor';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Liveness, engine and database status. Never exposes secrets or data, only which adapters work. */
export async function GET(): Promise<NextResponse> {
  const { config, storage, probeDatabase } = getRuntimeServices();
  const database = await probeDatabase().catch((error: unknown) => ({
    ok: false,
    message: error instanceof Error ? error.message.slice(0, 160) : 'unreachable',
  }));
  return NextResponse.json(
    {
      status: database.ok ? 'ok' : 'degraded',
      database,
      engine: config.offlineMode ? 'offline-rules' : 'gemini',
      model: config.offlineMode ? OFFLINE_MODEL_NAME : config.geminiModel,
      liveVerification: config.liveVerification,
      storage,
      time: new Date().toISOString(),
    },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
