import { NextResponse } from 'next/server';
import { reset } from '../../../lib/store.mjs';

export const dynamic = 'force-dynamic';

// POST /api/reset -> clears swipes + matches (demo convenience only)
export async function POST() {
  reset();
  return NextResponse.json({ ok: true });
}
