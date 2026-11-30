import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { NextRequest, NextResponse } from 'next/server';
import { ACCEPTED_TYPES } from '@/lib/types';

export async function POST(request: NextRequest) {
  let body: HandleUploadBody;
  try {
    body = (await request.json()) as HandleUploadBody;
  } catch (err) {
    console.error('[upload] failed to parse body:', err);
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  console.log('[upload] type:', (body as { type?: string }).type);

  try {
    const jsonResponse = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async () => ({
        allowedContentTypes: [...ACCEPTED_TYPES.image, ...ACCEPTED_TYPES.video],
        maximumSizeInBytes: 500 * 1024 * 1024,
      }),
      onUploadCompleted: async ({ blob }) => {
        console.log('[upload] completed:', blob.url);
      },
    });
    console.log('[upload] response ok');
    return NextResponse.json(jsonResponse);
  } catch (err) {
    console.error('[upload] handleUpload error:', err);
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
