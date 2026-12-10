'use client';

import { InspireImage } from '@/lib/types';
import ImageCard from './ImageCard';

type Props = {
  images: InspireImage[];
  loading: boolean;
  onSelect: (img: InspireImage) => void;
};

export default function Gallery({ images, loading, onSelect }: Props) {
  if (loading) {
    return (
      <div className="mt-12 flex items-center justify-center">
        <p className="text-white/30 text-sm">Loading...</p>
      </div>
    );
  }

  if (images.length === 0) {
    return (
      <div className="mt-24 flex flex-col items-center justify-center gap-3">
        <p className="text-white/20 text-sm">No screenshots yet.</p>
        <p className="text-white/15 text-xs">Click Upload or press ⌘V anywhere to add some juice.</p>
      </div>
    );
  }

  return (
    <div
      className="mt-6"
      style={{ columns: '5 220px', gap: '10px' }}
    >
      {images.map((img) => (
        <div key={img.id} className="mb-[10px] break-inside-avoid">
          <ImageCard image={img} onClick={() => onSelect(img)} />
        </div>
      ))}
    </div>
  );
}
