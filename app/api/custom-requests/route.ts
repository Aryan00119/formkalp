import { NextRequest, NextResponse } from 'next/server';
import { getAllCustomRequests, createCustomRequest } from '@/lib/custom-requests-db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const email = req.nextUrl.searchParams.get('email') || undefined;
    const requests = getAllCustomRequests(email);
    return NextResponse.json({ ok: true, requests });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to load custom requests' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body?.productId || !body?.customerEmail) {
      return NextResponse.json(
        { ok: false, error: 'Product and customer email are required' },
        { status: 400 }
      );
    }
    const created = createCustomRequest(body);
    return NextResponse.json({ ok: true, request: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to submit request' },
      { status: 500 }
    );
  }
}
