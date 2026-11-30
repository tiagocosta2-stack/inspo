import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { NextRequest, NextResponse } from 'next/server';
import { ACCEPTED_TYPES } from '@/lib/types';

export async function POST(request: NextRequest) {
  const body = (await request.json()) as HandleUploadBody;

  const jsonResponse = await handleUpload({
    body,
    request,
    onBeforeGenerateToken: async () => ({
      allowedContentTypes: [...ACCEPTED_TYPES.image, ...ACCEPTED_TYPES.video],
      maximumSizeInBytes: 500 * 1024 * 1024,
    }),
    onUploadCompleted: async () => {},
  });

  return NextResponse.json(jsonResponse);
}
