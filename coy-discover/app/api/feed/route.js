import { NextResponse } from 'next/server';
import { feed } from '../../../lib/store.mjs';

export const dynamic = 'force-dynamic';

// GET /feed -> profiles the user has not swiped on yet
export async function GET() {
  return NextResponse.json({ profiles: feed() }, { headers: { 'Cache-Control': 'no-store' } });
}
