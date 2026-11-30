'use client';

import { useRef } from 'react';
import { InspireItem } from '@/lib/types';

type Props = { image: InspireItem; onClick: () => void };

export default function ImageCard({ image, onClick }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleMouseEnter = () => {
    videoRef.current?.play().catch(() => {});
  };
  const handleMouseLeave = () => {
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  };

  return (
    <button
      onClick={onClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className="group relative block w-full overflow-hidden rounded-xl focus:outline-none"
    >
      {image.mediaType === 'video' ? (
        <video
          ref={videoRef}
          src={image.url}
          muted
          loop
          playsInline
          preload="metadata"
          className="w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image.url}
          alt={image.title}
          className="w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
          loading="lazy"
        />
      )}

      {/* Hover overlay */}
      <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100">
        <div className="flex w-full items-center gap-2 p-3">
          {image.mediaType === 'video' && (
            <span className="shrink-0 rounded bg-white/20 px-1.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
              VIDEO
            </span>
          )}
          <p className="text-[13px] font-medium text-white line-clamp-1">{image.title}</p>
        </div>
      </div>
    </button>
  );
}
