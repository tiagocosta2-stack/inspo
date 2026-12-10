'use client';

import { useRef } from 'react';
import { InspireItem } from '@/lib/types';
import { Star, Globe } from 'lucide-react';

type Props = { image: InspireItem; onClick: () => void };

export default function ImageCard({ image, onClick }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);

  if (image.mediaType === 'repo') {
    const { repoMeta } = image;
    return (
      <button
        onClick={onClick}
        className="group relative block w-full overflow-hidden rounded-xl bg-[#141414] border border-white/[0.07] p-4 text-left transition-all duration-200 hover:border-white/[0.15] hover:bg-[#1a1a1a] focus:outline-none"
      >
        <div className="mb-3 flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-white/[0.07]">
            <Globe className="h-3.5 w-3.5 text-white/50" />
          </div>
          <span className="text-[11px] font-medium uppercase tracking-widest text-white/30">Repo</span>
        </div>

        <p className="mb-1 text-[14px] font-semibold leading-snug text-white">{repoMeta?.repo ?? image.title}</p>
        {repoMeta?.description && (
          <p className="mb-4 text-[12px] leading-relaxed text-white/40 line-clamp-2">{repoMeta.description}</p>
        )}

        <div className="flex items-center gap-3">
          {repoMeta?.language && (
            <span className="text-[11px] text-white/30">{repoMeta.language}</span>
          )}
          {typeof repoMeta?.stars === 'number' && (
            <span className="flex items-center gap-1 text-[11px] text-white/30">
              <Star className="h-3 w-3" />
              {repoMeta.stars.toLocaleString()}
            </span>
          )}
          {repoMeta?.homepage && (
            <span className="ml-auto text-[11px] text-white/20">Live</span>
          )}
        </div>
      </button>
    );
  }

  const handleMouseEnter = () => { videoRef.current?.play().catch(() => {}); };
  const handleMouseLeave = () => {
    if (videoRef.current) { videoRef.current.pause(); videoRef.current.currentTime = 0; }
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
