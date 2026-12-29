import { NextRequest, NextResponse } from 'next/server';
import { getProductById, updateProductById, deleteProductById } from '@/lib/catalog-db';

export const dynamic = 'force-dynamic';

export async function GET(_req: NextRequest, context: { params: { id: string } }) {
  try {
    const id = decodeURIComponent(context.params.id);
    const product = getProductById(id);
    if (!product) {
      return NextResponse.json({ ok: false, error: 'Product not found' }, { status: 404 });
    }
    return NextResponse.json({ ok: true, product });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to load product' },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest, context: { params: { id: string } }) {
  try {
    const id = decodeURIComponent(context.params.id);
    const body = await req.json();
    const updated = updateProductById(id, body);
    if (!updated) {
      return NextResponse.json({ ok: false, error: 'Product not found' }, { status: 404 });
    }
    return NextResponse.json({ ok: true, product: updated });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to update product' },
      { status: 500 }
    );
  }
}

export async function DELETE(_req: NextRequest, context: { params: { id: string } }) {
  try {
    const id = decodeURIComponent(context.params.id);
    const ok = deleteProductById(id);
    if (!ok) {
      return NextResponse.json({ ok: false, error: 'Product not found' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to delete product' },
      { status: 500 }
    );
  }
}
