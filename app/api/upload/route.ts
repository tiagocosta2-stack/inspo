import { NextRequest, NextResponse } from 'next/server';
import { put } from '@vercel/blob';
import { v4 as uuidv4 } from 'uuid';
import { addImage } from '@/lib/store';
import { InspireItem, MediaTags, getMediaType } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const title = (formData.get('title') as string | null)?.trim();
    const source = (formData.get('source') as string | null)?.trim() ?? '';
    const tagsRaw = formData.get('tags') as string | null;

    if (!file || !title) {
      return NextResponse.json({ error: 'File and title are required' }, { status: 400 });
    }

    const tags: MediaTags = tagsRaw
      ? JSON.parse(tagsRaw)
      : { category: [], screens: [], uiElements: [], flows: [], platform: '', colorScheme: '', style: '' };

    const bytes = await file.arrayBuffer();
    const id = uuidv4();
    const mimeType = file.type || 'image/png';
    const mediaType = getMediaType(mimeType);
    const ext = file.name.split('.').pop() || (mediaType === 'video' ? 'mp4' : 'png');

    const blob = await put(`media/${id}.${ext}`, Buffer.from(bytes), {
      access: 'public',
      contentType: mimeType,
    });

    const item: InspireItem = {
      id,
      url: blob.url,
      mediaType,
      title,
      source,
      uploadedAt: new Date().toISOString(),
      tags,
    };

    await addImage(item);

    return NextResponse.json(item);
  } catch (err) {
    console.error('Upload error:', err);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}
