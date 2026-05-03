import { NextResponse } from 'next/server';
import { getThreshold, setThreshold } from '@/lib/db';

export async function GET() {
  return NextResponse.json({ threshold: getThreshold() });
}

export async function POST(request: Request) {
  const { threshold } = await request.json();
  if (typeof threshold !== 'number') {
    return NextResponse.json({ error: 'Threshold deve ser número' }, { status: 400 });
  }
  setThreshold(threshold);
  return NextResponse.json({ success: true, threshold });
}
