import { kv } from '@vercel/kv';
import { InspireItem } from './types';

const KEY = 'inspo:items';

export async function getAllImages(): Promise<InspireItem[]> {
  try {
    const items = await kv.lrange<InspireItem>(KEY, 0, -1);
    return (items ?? []).filter(Boolean);
  } catch {
    return [];
  }
}

export async function addImage(item: InspireItem): Promise<void> {
  await kv.lpush(KEY, item);
}

export async function deleteImage(id: string): Promise<void> {
  const items = await getAllImages();
  const filtered = items.filter((i) => i.id !== id);
  await kv.del(KEY);
  if (filtered.length > 0) {
    await kv.rpush(KEY, ...filtered);
  }
}
