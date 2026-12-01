'use client';

import { useEffect, useState } from 'react';
import { InspireItem } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { X, Pencil, Trash2 } from 'lucide-react';
import { formatDistanceToNow } from '@/lib/utils';
import EditModal from './EditModal';

function MetaRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-white/[0.06] py-2.5">
      <span className="shrink-0 text-[12px] text-white/40">{label}</span>
      <span className="text-right text-[12px] font-medium text-white/90">{value}</span>
    </div>
  );
}

type Props = {
  image: InspireItem;
  onClose: () => void;
  onUpdated?: (item: InspireItem) => void;
  onDeleted?: (id: string) => void;
};

export default function ImageDetail({ image, onClose, onUpdated, onDeleted }: Props) {
  const [current, setCurrent] = useState(image);
  const [showEdit, setShowEdit] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { tags } = current;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !showEdit) onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, showEdit]);

  const handleDelete = async () => {
    if (!confirm('Delete this item?')) return;
    setDeleting(true);
    await fetch('/api/metadata', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: current.id }),
    });
    onDeleted?.(current.id);
    onClose();
  };

  const tagGroups = [
    { label: 'Category', values: tags.category },
    { label: 'Screens', values: tags.screens },
    { label: 'UI Elements', values: tags.uiElements },
    { label: 'Flows', values: tags.flows },
  ];

  return (
    <>
      <div className="fixed inset-0 z-50 flex">
        <div className="absolute inset-0 bg-black/60 backdrop-blur-md" onClick={onClose} />

        {/* Left sidebar */}
        <aside className="relative z-10 flex h-full w-64 shrink-0 flex-col border-r border-white/[0.08] bg-[#0d0d0d]">
          <ScrollArea className="flex-1 px-5 py-5">
            <div className="mb-5 overflow-hidden rounded-lg">
              {current.mediaType === 'video' ? (
                <video src={current.url} muted preload="metadata" className="w-full object-cover" />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={current.url} alt={current.title} className="w-full object-cover" />
              )}
            </div>

            <p className="mb-1 text-[11px] font-medium uppercase tracking-widest text-white/30">
              {current.mediaType === 'video' ? 'Video' : 'Design'}
            </p>
            <h2 className="mb-2 text-[15px] font-semibold leading-snug text-white">{current.title}</h2>
            <p className="mb-5 text-[12px] text-white/40">
              {formatDistanceToNow(new Date(current.uploadedAt))}
            </p>

            <div className="mb-5">
              {current.product && <MetaRow label="Product" value={current.product} />}
              {current.category && <MetaRow label="Category" value={current.category} />}
              {current.githubRepo && (
                <MetaRow label="Repo" value={
                  <a href={current.githubRepo.startsWith('http') ? current.githubRepo : `https://${current.githubRepo}`}
                    target="_blank" rel="noopener noreferrer"
                    className="text-white/70 underline underline-offset-2 hover:text-white">
                    {current.githubRepo.replace(/^https?:\/\//, '')}
                  </a>
                } />
              )}
              {tags.platform && <MetaRow label="Platform" value={tags.platform} />}
              {tags.style && <MetaRow label="Style" value={tags.style} />}
              {tags.colorScheme && <MetaRow label="Color" value={tags.colorScheme} />}
            </div>

            {tagGroups.map(
              ({ label, values }) =>
                values.length > 0 && (
                  <div key={label} className="mb-4">
                    <p className="mb-2 text-[11px] text-white/30 uppercase tracking-widest">{label}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {values.map((v) => (
                        <Badge key={v} variant="secondary" className="border-0 bg-white/[0.08] text-[11px] text-white/70">
                          {v}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )
            )}
          </ScrollArea>

          {/* Actions */}
          <div className="flex gap-2 border-t border-white/[0.08] px-5 py-4">
            <button
              onClick={() => setShowEdit(true)}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-white/[0.07] py-2 text-[13px] font-medium text-white/70 transition-colors hover:bg-white/[0.12] hover:text-white"
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit
            </button>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-white/[0.07] py-2 text-[13px] font-medium text-white/70 transition-colors hover:bg-red-500/20 hover:text-red-400"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          </div>
        </aside>

        {/* Main media */}
        <div className="relative z-10 flex flex-1 items-center justify-center p-10">
          <button
            onClick={onClose}
            className="absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-md transition-opacity hover:opacity-80"
            aria-label="Close"
          >
            <X className="h-4 w-4 text-black" strokeWidth={2.5} />
          </button>

          {current.mediaType === 'video' ? (
            <video src={current.url} controls autoPlay loop muted
              className="max-h-[88vh] max-w-full rounded-2xl shadow-2xl" />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={current.url} alt={current.title}
              className="max-h-[88vh] max-w-full rounded-2xl shadow-2xl" />
          )}
        </div>
      </div>

      {showEdit && (
        <EditModal
          item={current}
          onClose={() => setShowEdit(false)}
          onSaved={(updated) => {
            setCurrent(updated);
            onUpdated?.(updated);
            setShowEdit(false);
          }}
        />
      )}
    </>
  );
}
