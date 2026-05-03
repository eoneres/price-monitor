import { NextResponse } from 'next/server';
import { getProductById, updateProduct, deleteProduct, toggleProductActive } from '@/lib/db';

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const id = parseInt(params.id);
  const product = getProductById(id);
  if (!product) return NextResponse.json({ error: 'Produto não encontrado' }, { status: 404 });
  return NextResponse.json(product);
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const id = parseInt(params.id);
  const { name, url, threshold } = await request.json();
  updateProduct(id, name, url, threshold);
  return NextResponse.json({ success: true });
}

export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  const id = parseInt(params.id);
  deleteProduct(id);
  return NextResponse.json({ success: true });
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const id = parseInt(params.id);
  const { active } = await request.json();
  if (typeof active !== 'boolean') {
    return NextResponse.json({ error: 'active deve ser boolean' }, { status: 400 });
  }
  toggleProductActive(id, active);
  return NextResponse.json({ success: true });
}
