import { NextResponse } from 'next/server';
import { getPriceHistory } from '@/lib/db';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const productId = url.searchParams.get('productId');
  if (!productId) {
    return NextResponse.json({ error: 'productId é obrigatório' }, { status: 400 });
  }
  const history = getPriceHistory(parseInt(productId));
  return NextResponse.json(history);
}
