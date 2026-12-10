import { NextRequest, NextResponse } from 'next/server';
import { addImage, deleteImage } from '@/lib/store';
import { InspireItem } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const item = (await request.json()) as InspireItem;
    await addImage(item);
    return NextResponse.json(item);
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const item = (await request.json()) as InspireItem;
    await addImage(item);
    return NextResponse.json(item);
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { id } = await request.json();
    await deleteImage(id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
