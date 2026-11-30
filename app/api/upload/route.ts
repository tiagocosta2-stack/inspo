import { put } from '@vercel/blob';

export const runtime = 'edge';

export async function POST(request: Request) {
  const contentType = request.headers.get('content-type') ?? 'application/octet-stream';
  const id = request.headers.get('x-upload-id');
  const filename = request.headers.get('x-filename') ?? 'upload';

  if (!id) {
    return Response.json({ error: 'x-upload-id required' }, { status: 400 });
  }

  const ext = filename.split('.').pop()?.toLowerCase() ?? 'bin';

  try {
    const blob = await put(`media/${id}.${ext}`, request.body!, {
      access: 'public',
      contentType,
      addRandomSuffix: false,
    });
    return Response.json({ url: blob.url });
  } catch (err) {
    return Response.json({ error: String(err) }, { status: 500 });
  }
}
