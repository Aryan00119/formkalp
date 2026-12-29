import { NextRequest, NextResponse } from 'next/server';
import { getAllCategories, createCategory } from '@/lib/catalog-db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const categories = getAllCategories();
    return NextResponse.json({ ok: true, categories });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to load categories' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body?.title || String(body.title).trim().length === 0) {
      return NextResponse.json({ ok: false, error: 'Category title is required' }, { status: 400 });
    }
    const category = createCategory(body);
    return NextResponse.json({ ok: true, category }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to create category' },
      { status: 500 }
    );
  }
}
