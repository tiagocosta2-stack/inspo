'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { InspireImage, InspireItem } from '@/lib/types';
import Gallery from '@/components/Gallery';
import ImageDetail from '@/components/ImageDetail';
import UploadModal from '@/components/UploadModal';
import { cn } from '@/lib/utils';
import { Upload } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

type Section = 'inspo' | 'our-work' | 'skills' | 'assets' | 'open-source';
type MediaFilter = 'all' | 'repo' | 'video' | 'image';

const MEDIA_FILTERS: { id: MediaFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'repo', label: 'Prototypes' },
  { id: 'video', label: 'Videos' },
  { id: 'image', label: 'Images' },
];

export default function HomePage() {
  const [images, setImages] = useState<InspireImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<InspireImage | null>(null);
  const [showUpload, setShowUpload] = useState(false);
  const [droppedFile, setDroppedFile] = useState<File | null>(null);
  const [section, setSection] = useState<Section>('our-work');
  const [mediaFilter, setMediaFilter] = useState<MediaFilter>('all');
  const [pageDragging, setPageDragging] = useState(false);
  const [repoLoading, setRepoLoading] = useState(false);
  const dragCounter = useRef(0);

  const handleGithubPaste = useCallback(async (url: string) => {
    setRepoLoading(true);
    try {
      const res = await fetch('/api/repo', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });
      if (!res.ok) return;
      const repoMeta = await res.json();
      const item: InspireItem = {
        id: uuidv4(),
        url,
        mediaType: 'repo',
        title: repoMeta.repo,
        product: repoMeta.owner,
        uploadedAt: new Date().toISOString(),
        tags: { category: [], screens: [], uiElements: [], flows: [], platform: '', colorScheme: '', style: '' },
        section: 'our-work',
        githubRepo: url,
        repoMeta,
      };
      await fetch('/api/metadata', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      });
      setImages((prev) => [item, ...prev]);
    } finally {
      setRepoLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch('/api/images')
      .then((r) => r.json())
      .then(setImages)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      if (showUpload) return;
      const fileItem = Array.from(e.clipboardData?.items ?? []).find((i) =>
        i.type.startsWith('image/') || i.type.startsWith('video/')
      );
      if (fileItem) {
        const file = fileItem.getAsFile();
        if (file) { setDroppedFile(file); setShowUpload(true); return; }
      }
      const textItem = Array.from(e.clipboardData?.items ?? []).find((i) => i.type === 'text/plain');
      if (textItem) {
        textItem.getAsString((text) => {
          if (/github\.[^/\s]+\/[^/\s]+\/[^/?\s#]+/.test(text.trim())) {
            handleGithubPaste(text.trim());
          }
        });
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [showUpload, handleGithubPaste]);

  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    dragCounter.current++;
    if (e.dataTransfer.types.includes('Files')) setPageDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    dragCounter.current--;
    if (dragCounter.current === 0) setPageDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => { e.preventDefault(); }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    dragCounter.current = 0;
    setPageDragging(false);
    if (showUpload) return;
    const file = e.dataTransfer.files[0];
    if (file) { setDroppedFile(file); setShowUpload(true); }
  }, [showUpload]);

  const filtered = images.filter((img) => {
    if (img.section !== section) return false;
    if (mediaFilter === 'repo' && img.mediaType !== 'repo') return false;
    if (mediaFilter === 'video' && img.mediaType !== 'video') return false;
    if (mediaFilter === 'image' && img.mediaType !== 'image') return false;
    return true;
  });

  return (
    <div
      className="flex h-screen bg-[#0d0d0d] text-white overflow-hidden"
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      {/* Page drag overlay */}
      {pageDragging && (
        <div className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center border-2 border-dashed border-white/30 bg-black/60 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-3">
            <Upload className="h-10 w-10 text-white/50" />
            <p className="text-[15px] font-medium text-white/60">Drop to upload</p>
          </div>
        </div>
      )}

      {/* Sidebar */}
      <aside className="flex w-48 shrink-0 flex-col border-r border-white/[0.06] px-5 py-6">
        <span className="mb-8 text-[15px] font-semibold text-white">Juice Factory</span>

        <p className="mb-2 text-[11px] font-medium uppercase tracking-widest text-white/30">Browse</p>
        <nav className="mb-6 flex flex-col gap-0.5">
          <button
            onClick={() => setSection('our-work')}
            className={cn(
              'flex items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[13px] transition-colors',
              section === 'our-work' ? 'font-semibold text-white' : 'text-white/50 hover:text-white/80'
            )}
          >
            Our work
            {section === 'our-work' && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
          </button>
          <button
            onClick={() => setSection('inspo')}
            className={cn(
              'flex items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[13px] transition-colors',
              section === 'inspo' ? 'font-semibold text-white' : 'text-white/50 hover:text-white/80'
            )}
          >
            Inspo
            {section === 'inspo' && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
          </button>
        </nav>

        <p className="mb-2 text-[11px] font-medium uppercase tracking-widest text-white/30">Resources</p>
        <nav className="flex flex-col gap-0.5">
          {([
            { id: 'skills', label: 'Skills' },
            { id: 'assets', label: 'Assets' },
            { id: 'open-source', label: 'Open Source' },
          ] as { id: Section; label: string }[]).map(({ id, label }) => (
            <button
              key={id}
              onClick={() => setSection(id)}
              className={cn(
                'flex items-center gap-2 rounded-lg px-2 py-1.5 text-left text-[13px] transition-colors',
                section === id ? 'font-semibold text-white' : 'text-white/50 hover:text-white/80'
              )}
            >
              {label}
              {section === id && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main content */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top bar */}
        <header className="flex items-center justify-between border-b border-white/[0.06] px-6 py-4">
          <div className="flex items-center gap-2">
            {MEDIA_FILTERS.map(({ id, label }) => (
              <button
                key={id}
                onClick={() => setMediaFilter(id)}
                className={cn(
                  'rounded-full px-3.5 py-1 text-[13px] font-medium transition-colors',
                  mediaFilter === id
                    ? 'bg-white text-black'
                    : 'text-white/50 hover:text-white/80'
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3">
            {repoLoading && <span className="text-[12px] text-white/40">Adding repo…</span>}
            <button
              onClick={() => { setDroppedFile(null); setShowUpload(true); }}
              className="rounded-full px-4 py-1.5 text-[13px] font-medium bg-white/[0.07] text-white/60 hover:bg-white/[0.12] hover:text-white/90 transition-colors"
            >
              Upload
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto px-5 pb-16 pt-5">
          <Gallery images={filtered} loading={loading} onSelect={setSelectedImage} />
        </main>
      </div>

      {selectedImage && (
        <ImageDetail
          image={selectedImage}
          onClose={() => setSelectedImage(null)}
          onUpdated={(updated) => setImages((prev) => prev.map((img) => img.id === updated.id ? updated : img))}
          onDeleted={(id) => { setImages((prev) => prev.filter((img) => img.id !== id)); setSelectedImage(null); }}
        />
      )}

      {showUpload && (
        <UploadModal
          initialFile={droppedFile}
          onClose={() => { setShowUpload(false); setDroppedFile(null); }}
          onUploaded={(img) => {
            setImages((prev) => [img, ...prev]);
            setShowUpload(false);
            setDroppedFile(null);
          }}
        />
      )}
    </div>
  );
}
