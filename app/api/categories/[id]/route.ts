import { NextRequest, NextResponse } from 'next/server';
import { updateCategoryById, deleteCategoryById } from '@/lib/catalog-db';

export const dynamic = 'force-dynamic';

export async function PUT(req: NextRequest, context: { params: { id: string } }) {
  try {
    const id = decodeURIComponent(context.params.id);
    const body = await req.json();
    const updated = updateCategoryById(id, body);
    if (!updated) {
      return NextResponse.json({ ok: false, error: 'Category not found' }, { status: 404 });
    }
    return NextResponse.json({ ok: true, category: updated });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to update category' },
      { status: 500 }
    );
  }
}

export async function DELETE(_req: NextRequest, context: { params: { id: string } }) {
  try {
    const id = decodeURIComponent(context.params.id);
    const ok = deleteCategoryById(id);
    if (!ok) {
      return NextResponse.json({ ok: false, error: 'Category not found' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to delete category' },
      { status: 500 }
    );
  }
}
