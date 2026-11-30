import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { NextRequest, NextResponse } from 'next/server';
import { ACCEPTED_TYPES } from '@/lib/types';

// Handles the client-side upload token handshake — file goes directly to Blob, not through this function
export async function POST(request: NextRequest) {
  const body = (await request.json()) as HandleUploadBody;

  const jsonResponse = await handleUpload({
    body,
    request,
    onBeforeGenerateToken: async () => ({
      allowedContentTypes: [...ACCEPTED_TYPES.image, ...ACCEPTED_TYPES.video],
      maximumSizeInBytes: 500 * 1024 * 1024, // 500MB
    }),
    onUploadCompleted: async () => {
      // metadata is saved separately via /api/metadata
    },
  });

  return NextResponse.json(jsonResponse);
}
