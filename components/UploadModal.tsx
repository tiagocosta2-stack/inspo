'use client';

import { useState, useRef, useEffect, useCallback, DragEvent } from 'react';
import { upload } from '@vercel/blob/client';
import { v4 as uuidv4 } from 'uuid';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { X, Upload, Loader2 } from 'lucide-react';
import { InspireItem, TAXONOMY, MediaTags, getMediaType, ACCEPTED_TYPES } from '@/lib/types';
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

type TagKey = keyof MediaTags;

function ChipGroup({
  label,
  options,
  multi,
  selected,
  onToggle,
}: {
  label: string;
  options: string[];
  multi: boolean;
  selected: string | string[];
  onToggle: (val: string) => void;
}) {
  const isSelected = (v: string) =>
    multi ? (selected as string[]).includes(v) : selected === v;

  return (
    <div>
      <p className="mb-2 text-[11px] font-medium uppercase tracking-widest text-white/30">
        {label}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {options.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => onToggle(opt)}
            className={cn(
              'rounded-full border px-2.5 py-1 text-[12px] transition-colors',
              isSelected(opt)
                ? 'border-white/40 bg-white/10 text-white'
                : 'border-white/[0.1] bg-transparent text-white/40 hover:border-white/20 hover:text-white/70'
            )}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

const ACCEPTED_MIME = [...ACCEPTED_TYPES.image, ...ACCEPTED_TYPES.video].join(',');

export default function UploadModal({ initialFile, onClose, onUploaded }: Props) {
  const [file, setFile] = useState<File | null>(initialFile);
  const [preview, setPreview] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [title, setTitle] = useState('');
  const [source, setSource] = useState('');
  const [tags, setTags] = useState<MediaTags>(EMPTY_TAGS);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const applyFile = useCallback((f: File) => {
    setFile(f);
    const mt = getMediaType(f.type);
    setMediaType(mt);
    const url = URL.createObjectURL(f);
    setPreview(url);
    if (!title) setTitle(f.name.replace(/\.[^/.]+$/, ''));
  }, [title]);

  useEffect(() => {
    if (initialFile) applyFile(initialFile);
  }, [initialFile, applyFile]);

  // Paste inside modal
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const item = Array.from(e.clipboardData?.items ?? []).find((i) =>
        i.type.startsWith('image/') || i.type.startsWith('video/')
      );
      if (item) {
        const f = item.getAsFile();
        if (f) applyFile(f);
      }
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

  const toggleMultiTag = (key: Extract<TagKey, 'category' | 'screens' | 'uiElements' | 'flows'>, val: string) => {
    setTags((prev) => {
      const cur = prev[key] as string[];
      return { ...prev, [key]: cur.includes(val) ? cur.filter((v) => v !== val) : [...cur, val] };
    });
  };

  const setSingleTag = (key: Extract<TagKey, 'platform' | 'colorScheme' | 'style'>, val: string) => {
    setTags((prev) => ({ ...prev, [key]: prev[key] === val ? '' : val }));
  };

  const handleUpload = async () => {
    if (!file || !title.trim()) { setError('Title is required'); return; }
    setError(null);
    setUploading(true);
    try {
      const id = uuidv4();
      const ext = file.name.split('.').pop() || (mediaType === 'video' ? 'mp4' : 'png');

      // Upload file directly from browser to Vercel Blob (bypasses function size limit)
      const blob = await upload(`media/${id}.${ext}`, file, {
        access: 'public',
        handleUploadUrl: '/api/upload',
      });

      const item: InspireItem = {
        id,
        url: blob.url,
        mediaType,
        title: title.trim(),
        source: source.trim(),
        uploadedAt: new Date().toISOString(),
        tags,
      };

      // Save metadata separately (small JSON payload, no size issues)
      const res = await fetch('/api/metadata', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      });
      if (!res.ok) throw new Error('Failed to save metadata');

      onUploaded(item);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />

      <div className="relative z-10 flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/[0.1] bg-[#141414]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
          <h2 className="text-[14px] font-semibold text-white">Add to Inspo</h2>
          <Button size="icon" variant="ghost" onClick={onClose} className="h-7 w-7 text-white/40 hover:text-white hover:bg-white/10">
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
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
              <input
                ref={fileInputRef}
                type="file"
                accept={ACCEPTED_MIME}
                className="hidden"
                onChange={(e) => { const f = e.target.files?.[0]; if (f) applyFile(f); }}
              />
            </div>
          ) : (
            <div className="relative">
              <div className="overflow-hidden rounded-xl bg-black/40">
                {mediaType === 'video' ? (
                  <video src={preview ?? ''} controls muted className="max-h-56 w-full object-contain" />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={preview ?? ''} alt="preview" className="max-h-56 w-full object-contain" />
                )}
              </div>
              <button
                onClick={() => { setFile(null); setPreview(null); }}
                className="absolute right-2 top-2 rounded-full bg-black/50 p-1 text-white/60 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Title + Source */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-[12px] text-white/50">Title *</Label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Onboarding Flow"
                className="border-white/[0.1] bg-white/[0.04] text-white placeholder:text-white/20 focus-visible:ring-white/20"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-[12px] text-white/50">Source</Label>
              <Input
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="e.g. Dribbble, Twitter"
                className="border-white/[0.1] bg-white/[0.04] text-white placeholder:text-white/20 focus-visible:ring-white/20"
              />
            </div>
          </div>

          {/* Tags */}
          <ChipGroup label="Category" options={TAXONOMY.category} multi selected={tags.category} onToggle={(v) => toggleMultiTag('category', v)} />
          <ChipGroup label="Screens" options={TAXONOMY.screens} multi selected={tags.screens} onToggle={(v) => toggleMultiTag('screens', v)} />
          <ChipGroup label="UI Elements" options={TAXONOMY.uiElements} multi selected={tags.uiElements} onToggle={(v) => toggleMultiTag('uiElements', v)} />
          <ChipGroup label="Flows" options={TAXONOMY.flows} multi selected={tags.flows} onToggle={(v) => toggleMultiTag('flows', v)} />
          <ChipGroup label="Platform" options={TAXONOMY.platform} multi={false} selected={tags.platform} onToggle={(v) => setSingleTag('platform', v)} />
          <ChipGroup label="Color Scheme" options={TAXONOMY.colorScheme} multi={false} selected={tags.colorScheme} onToggle={(v) => setSingleTag('colorScheme', v)} />
          <ChipGroup label="Style" options={TAXONOMY.style} multi={false} selected={tags.style} onToggle={(v) => setSingleTag('style', v)} />
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-white/[0.08] px-6 py-4">
          {error && <p className="text-[12px] text-red-400">{error}</p>}
          {!error && <span />}
          <Button
            onClick={handleUpload}
            disabled={uploading || !file}
            className="gap-2 bg-white text-black hover:bg-white/90"
          >
            {uploading ? (
              <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Uploading…</>
            ) : (
              <><Upload className="h-3.5 w-3.5" /> Upload</>
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
