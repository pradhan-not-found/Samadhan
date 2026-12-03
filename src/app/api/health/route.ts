import { NextResponse } from 'next/server';
import { getRuntimeServices } from '@/infrastructure/composition/service-factory';
import { OFFLINE_MODEL_NAME } from '@/infrastructure/offline/offline-rules-extractor';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** Liveness + engine status. Never exposes secrets, only which adapters are active. */
export function GET(): NextResponse {
  const { config, storage } = getRuntimeServices();
  return NextResponse.json(
    {
      status: 'ok',
      engine: config.offlineMode ? 'offline-rules' : 'gemini',
      model: config.offlineMode ? OFFLINE_MODEL_NAME : config.geminiModel,
      liveVerification: config.liveVerification,
      storage,
      time: new Date().toISOString(),
    },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
