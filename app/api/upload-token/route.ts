import { NextRequest, NextResponse } from 'next/server';
import { handleUploadPresigned, type HandleUploadPresignedBody } from '@vercel/blob/client';
import { issueSignedToken } from '@vercel/blob';
import { ACCEPTED_TYPES } from '@/lib/types';

const ALLOWED = [...ACCEPTED_TYPES.image, ...ACCEPTED_TYPES.video];

export async function POST(request: NextRequest) {
  const body = await request.json() as HandleUploadPresignedBody;

  // CDN completion callback — just acknowledge it
  if (body.type === 'blob.upload-completed') {
    return NextResponse.json({ type: 'blob.upload-completed', response: 'ok' });
  }

  const jsonResponse = await handleUploadPresigned({
    body,
    request,
    getSignedToken: async (pathname) => ({
      token: await issueSignedToken({
        pathname,
        operations: ['put'],
        allowedContentTypes: ALLOWED,
        maximumSizeInBytes: 500 * 1024 * 1024,
      }),
    }),
  });

  return NextResponse.json(jsonResponse);
}
