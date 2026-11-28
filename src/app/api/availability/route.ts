import { connection, NextResponse } from 'next/server';
import { getDb } from '@/lib/db/client';
import { getUnavailable } from '@/lib/availability';

export async function GET() {
  await connection();
  try {
    const unavailable = await getUnavailable(await getDb());
    return NextResponse.json(
      { unavailable },
      { headers: { 'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60' } },
    );
  } catch (err) {
    console.error('[availability]', err);
    // Fail open: the order action re-checks availability authoritatively.
    return NextResponse.json({ unavailable: {} });
  }
}
