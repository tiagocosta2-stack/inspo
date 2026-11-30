import { put } from '@vercel/blob';
import { NextRequest } from 'next/server';

export const runtime = 'edge';

export async function POST(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  const filename = searchParams.get('filename') || 'upload';
  const contentType = request.headers.get('content-type') || 'application/octet-stream';

  if (!id) return Response.json({ error: 'id required' }, { status: 400 });

  const ext = filename.split('.').pop() || 'bin';

  const blob = await put(`media/${id}.${ext}`, request.body!, {
    access: 'public',
    contentType,
  });

  return Response.json({ url: blob.url });
}
