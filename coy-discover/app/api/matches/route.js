import { NextResponse } from 'next/server';
import { matches } from '../../../lib/store.mjs';

export const dynamic = 'force-dynamic';

// GET /matches -> the user's mutual matches (newest first)
export async function GET() {
  return NextResponse.json({ matches: matches() }, { headers: { 'Cache-Control': 'no-store' } });
}
