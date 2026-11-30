import { NextRequest, NextResponse } from 'next/server';
import { addImage } from '@/lib/store';
import { InspireItem } from '@/lib/types';

export async function POST(request: NextRequest) {
  const item = (await request.json()) as InspireItem;
  await addImage(item);
  return NextResponse.json(item);
}
