'use client';

import { useState, useRef, useEffect, useCallback, DragEvent } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { uploadPresigned } from '@vercel/blob/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { X, Upload, Loader2 } from 'lucide-react';
import { InspireItem, MediaTags, getMediaType, ACCEPTED_TYPES, CATEGORIES } from '@/lib/types';
import { cn } from '@/lib/utils';

type Props = {
  initialFile: File | null;
  onClose: () => void;
  onUploaded: (item: InspireItem) => void;
};

const EMPTY_TAGS: MediaTags = {
  category: [], screens: [], uiElements: [], flows: [],
  platform: '', colorScheme: '', style: '',
};

const ACCEPTED_MIME = [...ACCEPTED_TYPES.image, ...ACCEPTED_TYPES.video].join(',');

export default function UploadModal({ initialFile, onClose, onUploaded }: Props) {
  const [file, setFile] = useState<File | null>(initialFile);
  const [preview, setPreview] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [title, setTitle] = useState('');
  const [product, setProduct] = useState('');
  const [section, setSection] = useState<'inspo' | 'our-work'>('inspo');
  const [category, setCategory] = useState<string | null>(null);
  const [githubRepo, setGithubRepo] = useState('');
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const applyFile = useCallback((f: File) => {
    setFile(f);
    setMediaType(getMediaType(f.type));
    setPreview(URL.createObjectURL(f));
    if (!title) setTitle(f.name.replace(/\.[^/.]+$/, ''));
  }, [title]);

  useEffect(() => {
    if (initialFile) applyFile(initialFile);
  }, [initialFile, applyFile]);

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const item = Array.from(e.clipboardData?.items ?? []).find(
        (i) => i.type.startsWith('image/') || i.type.startsWith('video/')
      );
      if (item) { const f = item.getAsFile(); if (f) applyFile(f); }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [applyFile]);

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) applyFile(f);
  };

  const handleUpload = async () => {
    if (!file || !title.trim()) { setError('Title is required'); return; }
    setError(null);
    setUploading(true);
    try {
      const id = uuidv4();
      const ext = file.name.split('.').pop() || (mediaType === 'video' ? 'mp4' : 'png');
      const pathname = `media/${id}.${ext}`;

      const blob = await uploadPresigned(pathname, file, {
        access: 'public',
        handleUploadUrl: '/api/upload-token',
      });
      const url = blob.url;

      const item: InspireItem = {
        id,
        url,
        mediaType,
        title: title.trim(),
        product: product.trim(),
        uploadedAt: new Date().toISOString(),
        tags: EMPTY_TAGS,
        section,
        category: category ?? undefined,
        githubRepo: section === 'our-work' && githubRepo.trim() ? githubRepo.trim() : undefined,
      };

      const res = await fetch('/api/metadata', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      });
      if (!res.ok) throw new Error('Failed to save metadata');

      onUploaded(item);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={!uploading ? onClose : undefined} />

      <div className="relative z-10 flex w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-white/[0.1] bg-[#141414]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
          <h2 className="text-[14px] font-semibold text-white">Add to Inspo</h2>
          <Button size="icon" variant="ghost" onClick={onClose} disabled={uploading}
            className="h-7 w-7 text-white/40 hover:text-white hover:bg-white/10">
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="px-6 py-5 space-y-4">
          {/* Drop zone / preview */}
          {!file ? (
            <div
              onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                'flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed py-14 transition-colors',
                dragging ? 'border-white/40 bg-white/[0.04]' : 'border-white/[0.12] hover:border-white/25'
              )}
            >
              <Upload className="h-6 w-6 text-white/30" />
              <p className="text-[13px] text-white/50">Drop a screenshot or video here</p>
              <p className="text-[12px] text-white/25">or press ⌘V to paste · PNG, JPG, GIF, MP4, MOV</p>
              <input ref={fileInputRef} type="file" accept={ACCEPTED_MIME} className="hidden"
                onChange={(e) => { const f = e.target.files?.[0]; if (f) applyFile(f); }} />
            </div>
          ) : (
            <div className="relative">
              <div className="overflow-hidden rounded-xl bg-black/40">
                {mediaType === 'video' ? (
                  <video src={preview ?? ''} muted className="max-h-48 w-full object-contain" />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={preview ?? ''} alt="preview" className="max-h-48 w-full object-contain" />
                )}
              </div>
              {!uploading && (
                <button onClick={() => { setFile(null); setPreview(null); }}
                  className="absolute right-2 top-2 rounded-full bg-black/50 p-1 text-white/60 hover:text-white">
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}

          {/* Title */}
          <div className="space-y-1.5">
            <Label className="text-[12px] text-white/50">Title *</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Onboarding Flow" disabled={uploading}
              className="border-white/[0.1] bg-white/[0.04] text-white placeholder:text-white/20 focus-visible:ring-white/20" />
          </div>

          {/* Product */}
          <div className="space-y-1.5">
            <Label className="text-[12px] text-white/50">Product</Label>
            <Input value={product} onChange={(e) => setProduct(e.target.value)}
              placeholder="e.g. Airbnb, Notion" disabled={uploading}
              className="border-white/[0.1] bg-white/[0.04] text-white placeholder:text-white/20 focus-visible:ring-white/20" />
          </div>

          {/* Section */}
          <div className="space-y-1.5">
            <Label className="text-[12px] text-white/50">Section</Label>
            <div className="flex gap-2">
              {(['inspo', 'our-work'] as const).map((s) => (
                <button key={s} onClick={() => setSection(s)} disabled={uploading}
                  className={cn('rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors',
                    section === s ? 'bg-white text-black' : 'bg-white/[0.07] text-white/60 hover:bg-white/[0.12]'
                  )}>
                  {s === 'inspo' ? 'Inspo' : 'My work'}
                </button>
              ))}
            </div>
          </div>

          {/* Github Repo — only shown for "our-work" */}
          {section === 'our-work' && (
            <div className="space-y-1.5">
              <Label className="text-[12px] text-white/50">Github Repo <span className="text-white/25">(optional)</span></Label>
              <Input value={githubRepo} onChange={(e) => setGithubRepo(e.target.value)}
                placeholder="e.g. github.com/org/repo" disabled={uploading}
                className="border-white/[0.1] bg-white/[0.04] text-white placeholder:text-white/20 focus-visible:ring-white/20" />
            </div>
          )}

          {/* Category */}
          <div className="space-y-1.5">
            <Label className="text-[12px] text-white/50">Category</Label>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button key={cat} onClick={() => setCategory(category === cat ? null : cat)} disabled={uploading}
                  className={cn('rounded-full px-3 py-1 text-[12px] font-medium transition-colors',
                    category === cat ? 'bg-white text-black' : 'bg-white/[0.07] text-white/60 hover:bg-white/[0.12]'
                  )}>
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Progress indicator */}
          {uploading && (
            <p className="text-[11px] text-white/30">Uploading, please wait…</p>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-white/[0.08] px-6 py-4">
          {error ? <p className="text-[12px] text-red-400">{error}</p> : <span />}
          <Button onClick={handleUpload} disabled={uploading || !file}
            className="gap-2 bg-white text-black hover:bg-white/90">
            {uploading
              ? <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Uploading…</>
              : <><Upload className="h-3.5 w-3.5" /> Upload</>}
          </Button>
        </div>
      </div>
    </div>
  );
}
