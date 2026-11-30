import { NextResponse } from 'next/server';
import { getAllImages } from '@/lib/store';

export async function GET() {
  const images = await getAllImages();
  return NextResponse.json(images);
}
