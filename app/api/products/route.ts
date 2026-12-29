import { NextRequest, NextResponse } from 'next/server';
import { getAllProducts, createProduct } from '@/lib/catalog-db';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const category = req.nextUrl.searchParams.get('category') || undefined;
    const products = getAllProducts(category);
    return NextResponse.json({ ok: true, products });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to load products' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body?.name || String(body.name).trim().length === 0) {
      return NextResponse.json({ ok: false, error: 'Product title is required' }, { status: 400 });
    }
    const product = createProduct(body);
    return NextResponse.json({ ok: true, product }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to create product' },
      { status: 500 }
    );
  }
}
