import { NextResponse } from 'next/server';
import { swipe } from '../../../lib/store.mjs';

export const dynamic = 'force-dynamic';

// POST /swipe { profileId, action: "like" | "pass" } -> { match, profile? }
export async function POST(request) {
  const body = await request.json().catch(() => null);
  const result = swipe(body?.profileId, body?.action);
  if (!result.ok) return NextResponse.json({ error: result.error }, { status: result.status });
  const { ok, status, ...payload } = result; // eslint-disable-line no-unused-vars
  return NextResponse.json(payload, { headers: { 'Cache-Control': 'no-store' } });
}
