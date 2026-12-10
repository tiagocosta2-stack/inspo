'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { InspireImage, InspireItem } from '@/lib/types';
import Gallery from '@/components/Gallery';
import ImageDetail from '@/components/ImageDetail';
import UploadModal from '@/components/UploadModal';
import { Button } from '@/components/ui/button';
import { Upload } from 'lucide-react';
import { cn } from '@/lib/utils';
import { v4 as uuidv4 } from 'uuid';

type Section = 'inspo' | 'our-work';

const SECTION_TABS: { id: Section; label: string }[] = [
  { id: 'our-work', label: 'Our work' },
  { id: 'inspo', label: 'Discover' },
];

export default function HomePage() {
  const [images, setImages] = useState<InspireImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<InspireImage | null>(null);
  const [showUpload, setShowUpload] = useState(false);
  const [droppedFile, setDroppedFile] = useState<File | null>(null);
  const [section, setSection] = useState<Section>('our-work');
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

  // Global paste handler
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

  // Page-level drag & drop
  const handleDragEnter = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    dragCounter.current++;
    if (e.dataTransfer.types.includes('Files')) setPageDragging(true);
  }, []);

  const handleDragLeave = useCallback(() => {
    dragCounter.current--;
    if (dragCounter.current === 0) setPageDragging(false);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    dragCounter.current = 0;
    setPageDragging(false);
    if (showUpload) return;
    const file = e.dataTransfer.files[0];
    if (file) { setDroppedFile(file); setShowUpload(true); }
  }, [showUpload]);

  const filtered = images.filter((img) => {
    if (section === 'inspo' && img.section === 'our-work') return false;
    if (section === 'our-work' && img.section !== 'our-work') return false;
    return true;
  });

  return (
    <div
      className="min-h-screen bg-[#0d0d0d] text-white"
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

      {/* Header */}
      <header className="flex items-center justify-between px-6 pt-6 pb-5">
        <span className="text-sm font-medium tracking-wide text-white/60">Juice Factory</span>
        <div className="flex items-center gap-3">
          {repoLoading && (
            <span className="text-[12px] text-white/40">Adding repo…</span>
          )}
          <Button
            size="sm"
            variant="outline"
            className="gap-2 border-white/20 bg-transparent text-white/80 hover:bg-white/10 hover:text-white"
            onClick={() => { setDroppedFile(null); setShowUpload(true); }}
          >
            <Upload className="h-3.5 w-3.5" />
            Upload
          </Button>
        </div>
      </header>

      {/* Section tabs */}
      <div className="flex items-center gap-2 px-6 pb-4">
        {SECTION_TABS.map(({ id, label }) => (
          <button
            key={id}
            onClick={() => setSection(id)}
            className={cn(
              'rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors',
              section === id
                ? 'bg-white text-black'
                : 'bg-white/[0.07] text-white/60 hover:bg-white/[0.12] hover:text-white/90'
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <main className="px-5 pb-16">
        <Gallery images={filtered} loading={loading} onSelect={setSelectedImage} />
      </main>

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

