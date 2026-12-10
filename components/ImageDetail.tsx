'use client';

import { useEffect, useRef, useState } from 'react';
import { Comment, InspireItem } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { X, Pencil, Trash2, Send } from 'lucide-react';
import { formatDistanceToNow } from '@/lib/utils';
import { v4 as uuidv4 } from 'uuid';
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
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const commentsEndRef = useRef<HTMLDivElement>(null);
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

  const handleAddComment = async () => {
    const text = commentText.trim();
    if (!text || submitting) return;
    setSubmitting(true);
    const newComment: Comment = { id: uuidv4(), text, createdAt: new Date().toISOString() };
    const updated: InspireItem = { ...current, comments: [...(current.comments ?? []), newComment] };
    await fetch('/api/metadata', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updated),
    });
    setCurrent(updated);
    onUpdated?.(updated);
    setCommentText('');
    setSubmitting(false);
    setTimeout(() => commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
  };

  const handleDeleteComment = async (commentId: string) => {
    const updated: InspireItem = {
      ...current,
      comments: (current.comments ?? []).filter((c) => c.id !== commentId),
    };
    await fetch('/api/metadata', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updated),
    });
    setCurrent(updated);
    onUpdated?.(updated);
  };

  const tagGroups = [
    { label: 'Category', values: tags.category },
    { label: 'Screens', values: tags.screens },
    { label: 'UI Elements', values: tags.uiElements },
    { label: 'Flows', values: tags.flows },
  ];

  const comments = current.comments ?? [];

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

            {/* Comments */}
            <div className="mt-6 border-t border-white/[0.06] pt-5">
              <p className="mb-3 text-[11px] font-medium uppercase tracking-widest text-white/30">
                Comments {comments.length > 0 && <span className="text-white/20">({comments.length})</span>}
              </p>
              {comments.length === 0 ? (
                <p className="text-[12px] text-white/20">No comments yet.</p>
              ) : (
                <div className="flex flex-col gap-3">
                  {comments.map((c) => (
                    <div key={c.id} className="group relative rounded-lg bg-white/[0.05] px-3 py-2.5">
                      <p className="text-[12px] leading-relaxed text-white/80">{c.text}</p>
                      <p className="mt-1 text-[10px] text-white/25">{formatDistanceToNow(new Date(c.createdAt))}</p>
                      <button
                        onClick={() => handleDeleteComment(c.id)}
                        className="absolute right-2 top-2 hidden h-5 w-5 items-center justify-center rounded text-white/30 hover:text-red-400 group-hover:flex"
                        aria-label="Delete comment"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                  <div ref={commentsEndRef} />
                </div>
              )}
            </div>
          </ScrollArea>

          {/* Comment input */}
          <div className="border-t border-white/[0.08] px-4 py-3">
            <div className="flex items-end gap-2">
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleAddComment(); } }}
                placeholder="Add a comment…"
                rows={2}
                className="flex-1 resize-none rounded-lg bg-white/[0.07] px-3 py-2 text-[12px] text-white/80 placeholder-white/25 outline-none focus:ring-1 focus:ring-white/20"
              />
              <button
                onClick={handleAddComment}
                disabled={!commentText.trim() || submitting}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.07] text-white/50 transition-colors hover:bg-white/[0.14] hover:text-white disabled:opacity-30"
                aria-label="Send"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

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

          {current.prototypeUrl ?? (current.mediaType === 'repo' ? current.repoMeta?.homepage : null) ? (
              <iframe
                src={current.prototypeUrl ?? current.repoMeta?.homepage ?? ''}
                className="h-full w-full rounded-2xl"
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                title={current.title}
              />
          ) : current.mediaType === 'repo' ? (
              <div className="flex flex-col items-center gap-4 text-center">
                <p className="text-[15px] text-white/50">No live prototype URL found for this repo.</p>
                {current.url && (
                  <a href={current.url} target="_blank" rel="noopener noreferrer"
                    className="text-[13px] text-white/40 underline underline-offset-2 hover:text-white/70">
                    Open on GitHub
                  </a>
                )}
              </div>
          ) : current.mediaType === 'video' ? (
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
