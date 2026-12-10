'use client';

import { useRef } from 'react';
import { InspireItem } from '@/lib/types';
import { Globe } from 'lucide-react';

type Props = { image: InspireItem; onClick: () => void };

export default function ImageCard({ image, onClick }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);

  if (image.mediaType === 'repo') {
    const { repoMeta } = image;
    const previewUrl = image.prototypeUrl ?? repoMeta?.homepage;
    const screenshotSrc = previewUrl
      ? `https://api.microlink.io?url=${encodeURIComponent(previewUrl)}&screenshot=true&meta=false&embed=screenshot.url`
      : null;

    return (
      <button
        onClick={onClick}
        className="group relative block w-full overflow-hidden rounded-xl focus:outline-none"
      >
        {screenshotSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={screenshotSrc}
            alt={repoMeta?.repo ?? image.title}
            className="w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            loading="lazy"
          />
        ) : (
          <div className="flex min-h-[140px] flex-col justify-between bg-[#141414] border border-white/[0.07] p-4">
            <div className="flex items-center gap-2">
              <Globe className="h-3.5 w-3.5 text-white/30" />
              <span className="text-[11px] font-medium uppercase tracking-widest text-white/30">Repo</span>
            </div>
            <p className="text-[14px] font-semibold text-white">{repoMeta?.repo ?? image.title}</p>
          </div>
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100">
          <div className="flex w-full items-center gap-2 p-3">
            <Globe className="h-3 w-3 shrink-0 text-white/60" />
            <p className="text-[13px] font-medium text-white line-clamp-1">{repoMeta?.repo ?? image.title}</p>
          </div>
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
