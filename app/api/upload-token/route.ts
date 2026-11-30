import { NextRequest, NextResponse } from 'next/server';
import { generateClientTokenFromReadWriteToken } from '@vercel/blob/client';
import { ACCEPTED_TYPES } from '@/lib/types';

export async function POST(request: NextRequest) {
  const { pathname, contentType } = await request.json();

  if (!pathname || !contentType) {
    return NextResponse.json({ error: 'pathname and contentType required' }, { status: 400 });
  }

  const allowedContentTypes = [...ACCEPTED_TYPES.image, ...ACCEPTED_TYPES.video];
  if (!allowedContentTypes.includes(contentType)) {
    return NextResponse.json({ error: 'Content type not allowed' }, { status: 400 });
  }

  const clientToken = await generateClientTokenFromReadWriteToken({
    pathname,
    allowedContentTypes,
    maximumSizeInBytes: 500 * 1024 * 1024, // 500MB
  });

  return NextResponse.json({ clientToken });
}
