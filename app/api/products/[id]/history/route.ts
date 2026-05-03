import { NextResponse } from 'next/server';
import { getPriceHistory } from '@/lib/db';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  // Garantir que params seja resolvido (Next.js 15 requer await)
  const resolvedParams = await params;
  const id = parseInt(resolvedParams.id);
  if (isNaN(id)) {
    return NextResponse.json({ error: 'ID inválido' }, { status: 400 });
  }
  const history = getPriceHistory(id);
  return NextResponse.json(history);
}
