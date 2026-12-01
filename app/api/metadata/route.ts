import { NextRequest, NextResponse } from 'next/server';
import { addImage, deleteImage } from '@/lib/store';
import { InspireItem } from '@/lib/types';

export async function POST(request: NextRequest) {
  const item = (await request.json()) as InspireItem;
  await addImage(item);
  return NextResponse.json(item);
}

export async function PUT(request: NextRequest) {
  const item = (await request.json()) as InspireItem;
  // Overwrite the existing metadata blob (addImage uses addRandomSuffix: false)
  await addImage(item);
  return NextResponse.json(item);
}

export async function DELETE(request: NextRequest) {
  const { id } = await request.json();
  await deleteImage(id);
  return NextResponse.json({ ok: true });
}
