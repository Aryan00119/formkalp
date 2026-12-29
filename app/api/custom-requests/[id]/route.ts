import { NextRequest, NextResponse } from 'next/server';
import { updateCustomRequestById, deleteCustomRequestById } from '@/lib/custom-requests-db';

export const dynamic = 'force-dynamic';

export async function PUT(req: NextRequest, context: { params: { id: string } }) {
  try {
    const id = decodeURIComponent(context.params.id);
    const body = await req.json();
    const updated = updateCustomRequestById(id, body);
    if (!updated) {
      return NextResponse.json({ ok: false, error: 'Request not found' }, { status: 404 });
    }
    return NextResponse.json({ ok: true, request: updated });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to update request' },
      { status: 500 }
    );
  }
}

export async function DELETE(_req: NextRequest, context: { params: { id: string } }) {
  try {
    const id = decodeURIComponent(context.params.id);
    const ok = deleteCustomRequestById(id);
    if (!ok) {
      return NextResponse.json({ ok: false, error: 'Request not found' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to delete request' },
      { status: 500 }
    );
  }
}
