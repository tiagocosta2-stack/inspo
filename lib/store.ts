import { list, put, del } from '@vercel/blob';
import { InspireItem } from './types';

const META_PREFIX = 'meta/';

export async function getAllImages(): Promise<InspireItem[]> {
  try {
    const { blobs } = await list({ prefix: META_PREFIX });
    if (blobs.length === 0) return [];
    const items = await Promise.all(
      blobs.map((b) => fetch(b.url, { cache: 'no-store' }).then((r) => r.json() as Promise<InspireItem>))
    );
    return items.sort(
      (a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime()
    );
  } catch {
    return [];
  }
}

export async function addImage(item: InspireItem): Promise<void> {
  // Delete first to guarantee clean overwrite
  const { blobs } = await list({ prefix: `${META_PREFIX}${item.id}` });
  if (blobs.length > 0) await del(blobs.map((b) => b.url));
  await put(`${META_PREFIX}${item.id}.json`, JSON.stringify(item), {
    access: 'public',
    contentType: 'application/json',
    addRandomSuffix: false,
  });
}

export async function deleteImage(id: string): Promise<void> {
  const { blobs } = await list({ prefix: `${META_PREFIX}${id}` });
  if (blobs.length > 0) {
    await del(blobs.map((b) => b.url));
  }
}
