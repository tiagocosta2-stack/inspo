'use client';

import { useEffect } from 'react';
import { InspireItem } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { X } from 'lucide-react';
import { formatDistanceToNow } from '@/lib/utils';

function MetaRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-white/[0.06] py-2.5">
      <span className="shrink-0 text-[12px] text-white/40">{label}</span>
      <span className="text-right text-[12px] font-medium text-white/90">{value}</span>
    </div>
  );
}

type Props = { image: InspireItem; onClose: () => void };

export default function ImageDetail({ image, onClose }: Props) {
  const { tags } = image;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const tagGroups = [
    { label: 'Category', values: tags.category },
    { label: 'Screens', values: tags.screens },
    { label: 'UI Elements', values: tags.uiElements },
    { label: 'Flows', values: tags.flows },
  ];

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={onClose} />

      {/* Left sidebar */}
      <aside className="relative z-10 flex h-full w-64 shrink-0 flex-col border-r border-white/[0.08] bg-[#0d0d0d]">
        <ScrollArea className="flex-1 px-5 py-5">
          {/* Thumbnail */}
          <div className="mb-5 overflow-hidden rounded-lg">
            {image.mediaType === 'video' ? (
              <video src={image.url} muted preload="metadata" className="w-full object-cover" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={image.url} alt={image.title} className="w-full object-cover" />
            )}
          </div>

          <p className="mb-1 text-[11px] font-medium uppercase tracking-widest text-white/30">
            {image.mediaType === 'video' ? 'Video' : 'Design'}
          </p>
          <h2 className="mb-2 text-[15px] font-semibold leading-snug text-white">
            {image.title}
          </h2>
          <p className="mb-5 text-[12px] text-white/40">
            {formatDistanceToNow(new Date(image.uploadedAt))}
          </p>

          <div className="mb-5">
            {image.product && <MetaRow label="Product" value={image.product} />}
            {tags.platform && <MetaRow label="Platform" value={tags.platform} />}
            {tags.style && <MetaRow label="Style" value={tags.style} />}
            {tags.colorScheme && <MetaRow label="Color" value={tags.colorScheme} />}
          </div>

          {tagGroups.map(
            ({ label, values }) =>
              values.length > 0 && (
                <div key={label} className="mb-4">
                  <p className="mb-2 text-[11px] text-white/30 uppercase tracking-widest">
                    {label}
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {values.map((v) => (
                      <Badge
                        key={v}
                        variant="secondary"
                        className="border-0 bg-white/[0.08] text-[11px] text-white/70"
                      >
                        {v}
                      </Badge>
                    ))}
                  </div>
                </div>
              )
          )}
        </ScrollArea>
      </aside>

      {/* Main media */}
      <div className="relative z-10 flex flex-1 items-center justify-center p-10">
        {/* Close button — white circle with black X */}
        <button
          onClick={onClose}
          className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-md transition-opacity hover:opacity-80"
          aria-label="Close"
        >
          <X className="h-4 w-4 text-black" strokeWidth={2.5} />
        </button>

        {image.mediaType === 'video' ? (
          <video
            src={image.url}
            controls
            autoPlay
            loop
            muted
            className="max-h-[88vh] max-w-full rounded-2xl shadow-2xl"
          />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image.url}
            alt={image.title}
            className="max-h-[88vh] max-w-full rounded-2xl shadow-2xl"
          />
        )}
      </div>
    </div>
  );
}
