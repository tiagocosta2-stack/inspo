'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { InspireImage, CATEGORIES } from '@/lib/types';
import Gallery from '@/components/Gallery';
import ImageDetail from '@/components/ImageDetail';
import UploadModal from '@/components/UploadModal';
import { Button } from '@/components/ui/button';
import { Upload } from 'lucide-react';
import { cn } from '@/lib/utils';

type Section = 'all' | 'inspo' | 'our-work';

const SECTION_TABS: { id: Section; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'inspo', label: 'Inspo' },
  { id: 'our-work', label: 'Our work' },
];

export default function HomePage() {
  const [images, setImages] = useState<InspireImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<InspireImage | null>(null);
  const [showUpload, setShowUpload] = useState(false);
  const [droppedFile, setDroppedFile] = useState<File | null>(null);
  const [section, setSection] = useState<Section>('all');
  const [category, setCategory] = useState<string | null>(null);
  const [pageDragging, setPageDragging] = useState(false);
  const dragCounter = useRef(0);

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
      const item = Array.from(e.clipboardData?.items ?? []).find((i) =>
        i.type.startsWith('image/') || i.type.startsWith('video/')
      );
      if (item) {
        const file = item.getAsFile();
        if (file) { setDroppedFile(file); setShowUpload(true); }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [showUpload]);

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
    if (category && img.category !== category) return false;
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
        <span className="text-sm font-medium tracking-wide text-white/60">inspo</span>
        <Button
          size="sm"
          variant="outline"
          className="gap-2 border-white/20 bg-transparent text-white/80 hover:bg-white/10 hover:text-white"
          onClick={() => { setDroppedFile(null); setShowUpload(true); }}
        >
          <Upload className="h-3.5 w-3.5" />
          Upload
        </Button>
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

      {/* Category pills */}
      <div className="flex items-center gap-2 overflow-x-auto px-6 pb-5 scrollbar-none">
        <button
          onClick={() => setCategory(null)}
          className={cn(
            'shrink-0 rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors',
            category === null
              ? 'bg-white text-black'
              : 'bg-white/[0.07] text-white/60 hover:bg-white/[0.12] hover:text-white/90'
          )}
        >
          All
        </button>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategory(category === cat ? null : cat)}
            className={cn(
              'shrink-0 rounded-full px-4 py-1.5 text-[13px] font-medium transition-colors',
              category === cat
                ? 'bg-white text-black'
                : 'bg-white/[0.07] text-white/60 hover:bg-white/[0.12] hover:text-white/90'
            )}
          >
            {cat}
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

