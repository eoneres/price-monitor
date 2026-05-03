import { NextResponse } from 'next/server';
import { getActiveProducts, addPriceRecord, getThreshold } from '@/lib/db';
import { fetchAmazonPrice } from '@/lib/scraper';
import { sendPriceAlert } from '@/lib/email';

export async function POST() {
  const products = getActiveProducts();
  if (products.length === 0) {
    return NextResponse.json({ error: 'Nenhum produto ativo' }, { status: 400 });
  }

  const threshold = getThreshold();
  const results = [];

  for (const product of products) {
    const price = await fetchAmazonPrice(product.url);
    if (price === null) {
      results.push({ product: product.name, price: null, error: 'Falha ao obter preço' });
      continue;
    }
    addPriceRecord(product.id, price);
    if (price <= threshold) {
      await sendPriceAlert(product.name, price, threshold);
    }
    results.push({ product: product.name, price });
  }

  return NextResponse.json({ threshold, results });
}
