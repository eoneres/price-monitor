import { NextResponse } from 'next/server';
import { getAllProducts, addProduct, updateProduct, deleteProduct } from '@/lib/db';

export async function GET() {
  const products = getAllProducts();
  return NextResponse.json(products);
}

export async function POST(request: Request) {
  const { name, url, active } = await request.json();
  if (!name || !url) {
    return NextResponse.json({ error: 'Nome e URL são obrigatórios' }, { status: 400 });
  }
  const id = addProduct(name, url, active !== undefined ? (active ? 1 : 0) : 1);
  return NextResponse.json({ id, name, url, active });
}

export async function PATCH(request: Request) {
  const { id, name, url, active } = await request.json();
  if (!id) return NextResponse.json({ error: 'ID obrigatório' }, { status: 400 });
  updateProduct(id, name, url, active !== undefined ? (active ? 1 : 0) : undefined);
  return NextResponse.json({ success: true });
}

export async function DELETE(request: Request) {
  const { id } = await request.json();
  if (!id) return NextResponse.json({ error: 'ID obrigatório' }, { status: 400 });
  deleteProduct(id);
  return NextResponse.json({ success: true });
}
