import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { NextRequest, NextResponse } from 'next/server';
import { ACCEPTED_TYPES } from '@/lib/types';

export async function POST(request: NextRequest) {
  const body = await request.json() as HandleUploadBody;

  // The CDN calls this endpoint after upload to unblock the browser's PUT.
  // We save metadata separately via /api/metadata so we don't need this callback.
  // Always return 200 so the CDN completes and responds to the browser.
  if (body.type === 'blob.upload-completed') {
    return NextResponse.json({ type: 'blob.upload-completed', response: 'ok' });
  }

  try {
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
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
