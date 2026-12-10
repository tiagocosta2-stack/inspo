'use client';

import { useState, useRef, useEffect, useCallback, DragEvent } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { uploadPresigned } from '@vercel/blob/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { X, Upload, Loader2 } from 'lucide-react';
import { InspireItem, MediaTags, getMediaType, ACCEPTED_TYPES } from '@/lib/types';

type SectionValue = 'our-work' | 'inspo' | 'skills' | 'assets' | 'open-source';

const SECTION_TABS: { id: SectionValue; label: string }[] = [
  { id: 'our-work', label: 'My work' },
  { id: 'inspo', label: 'Inspo' },
  { id: 'skills', label: 'Skills' },
  { id: 'assets', label: 'Assets' },
  { id: 'open-source', label: 'Open Source' },
];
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
  const [section, setSection] = useState<SectionValue>('our-work');
  const [githubRepo, setGithubRepo] = useState('');
  const [prototypeUrl, setPrototypeUrl] = useState('');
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
    if (!title.trim() && !githubRepo.trim()) { setError('Title is required'); return; }
    setError(null);
    setUploading(true);
    try {
      const id = uuidv4();

      // Repo-only card (no file)
      if (!file && (githubRepo.trim() || prototypeUrl.trim())) {
        let repoMeta = null;
        try {
          const r = await fetch('/api/repo', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url: githubRepo.trim() }),
          });
          if (r.ok) repoMeta = await r.json();
        } catch { /* ignore */ }

        const item: InspireItem = {
          id,
          url: githubRepo.trim(),
          mediaType: 'repo',
          title: title.trim() || repoMeta?.repo || githubRepo.trim(),
          product: product.trim() || repoMeta?.owner || '',
          uploadedAt: new Date().toISOString(),
          tags: EMPTY_TAGS,
          section,
          githubRepo: githubRepo.trim(),
          repoMeta: repoMeta ?? undefined,
          prototypeUrl: prototypeUrl.trim() || repoMeta?.homepage || undefined,
        };
        const res = await fetch('/api/metadata', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(item),
        });
        if (!res.ok) throw new Error('Failed to save metadata');
        onUploaded(item);
        return;
      }

      if (!file) { setError('Drop a file or enter a GitHub repo URL'); setUploading(false); return; }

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
        githubRepo: section === 'our-work' && githubRepo.trim() ? githubRepo.trim() : undefined,
        prototypeUrl: prototypeUrl.trim() || undefined,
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
          <h2 className="text-[14px] font-semibold text-white">Adding Juice</h2>
          <Button size="icon" variant="ghost" onClick={onClose} disabled={uploading}
            className="h-7 w-7 text-white/40 hover:text-white hover:bg-white/10">
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="px-6 py-5 space-y-4">
          {/* Section segmented control */}
          <div className="flex rounded-lg bg-white/[0.06] p-0.5">
            {SECTION_TABS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => setSection(id)}
                disabled={uploading}
                className={cn(
                  'flex-1 rounded-md py-1.5 text-[12px] font-medium transition-colors',
                  section === id ? 'bg-white text-black' : 'text-white/50 hover:text-white/80'
                )}
              >
                {label}
              </button>
            ))}
          </div>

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

          {/* Github Repo & Prototype URL — only for non-inspo sections */}
          {section !== 'inspo' && (
            <>
              <div className="space-y-1.5">
                <Label className="text-[12px] text-white/50">Github Repo <span className="text-white/25">(optional)</span></Label>
                <Input value={githubRepo} onChange={(e) => setGithubRepo(e.target.value)}
                  placeholder="e.g. github.com/org/repo" disabled={uploading}
                  className="border-white/[0.1] bg-white/[0.04] text-white placeholder:text-white/20 focus-visible:ring-white/20" />
              </div>

              <div className="space-y-1.5">
                <Label className="text-[12px] text-white/50">Prototype URL <span className="text-white/25">(optional)</span></Label>
                <Input value={prototypeUrl} onChange={(e) => setPrototypeUrl(e.target.value)}
                  placeholder="e.g. https://myapp.vercel.app" disabled={uploading}
                  className="border-white/[0.1] bg-white/[0.04] text-white placeholder:text-white/20 focus-visible:ring-white/20" />
              </div>
            </>
          )}

          {/* Progress indicator */}
          {uploading && (
            <p className="text-[11px] text-white/30">Uploading, please wait…</p>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-white/[0.08] px-6 py-4">
          {error ? <p className="text-[12px] text-red-400">{error}</p> : <span />}
          <Button onClick={handleUpload} disabled={uploading || (!file && !githubRepo.trim() && !prototypeUrl.trim())}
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
