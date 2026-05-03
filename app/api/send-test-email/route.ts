import { NextResponse } from 'next/server';
import { sendPriceAlert } from '@/lib/email';
import { getThreshold } from '@/lib/db';

export async function POST() {
  const threshold = getThreshold();
  await sendPriceAlert('Teste manual', threshold + 10, threshold);
  return NextResponse.json({ success: true });
}
