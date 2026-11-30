'use client';

import { useState, useEffect, useCallback } from 'react';
import { InspireImage, FILTER_COLUMNS } from '@/lib/types';
import FilterBar from '@/components/FilterBar';
import Gallery from '@/components/Gallery';
import ImageDetail from '@/components/ImageDetail';
import UploadModal from '@/components/UploadModal';
import { Button } from '@/components/ui/button';
import { Upload } from 'lucide-react';

type Filters = Record<string, string[]>;

export default function HomePage() {
  const [images, setImages] = useState<InspireImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<InspireImage | null>(null);
  const [showUpload, setShowUpload] = useState(false);
  const [pastedFile, setPastedFile] = useState<File | null>(null);
  const [filters, setFilters] = useState<Filters>({
    category: [], screens: [], uiElements: [], flows: [],
  });

  useEffect(() => {
    fetch('/api/images')
      .then((r) => r.json())
      .then(setImages)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Global paste handler — opens upload modal with pasted image
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      if (showUpload) return;
      const item = Array.from(e.clipboardData?.items ?? []).find((i) =>
        i.type.startsWith('image/')
      );
      if (item) {
        const file = item.getAsFile();
        if (file) { setPastedFile(file); setShowUpload(true); }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [showUpload]);

  const toggleFilter = useCallback((column: string, value: string) => {
    setFilters((prev) => {
      const cur = prev[column] ?? [];
      return {
        ...prev,
        [column]: cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value],
      };
    });
  }, []);

  const filteredImages = images.filter((img) =>
    FILTER_COLUMNS.every(({ key }) => {
      const active = filters[key] ?? [];
      if (active.length === 0) return true;
      const val = img.tags[key];
      return Array.isArray(val)
        ? active.some((v) => val.includes(v))
        : active.includes(val as string);
    })
  );

  return (
    <div className="min-h-screen bg-[#0d0d0d] text-white">
      {/* Header */}
      <header className="flex items-center justify-between px-6 pt-6 pb-4">
        <span className="text-sm font-medium tracking-wide text-white/60">inspo</span>
        <Button
          size="sm"
          variant="outline"
          className="gap-2 border-white/20 bg-transparent text-white/80 hover:bg-white/10 hover:text-white"
          onClick={() => { setPastedFile(null); setShowUpload(true); }}
        >
          <Upload className="h-3.5 w-3.5" />
          Upload
        </Button>
      </header>

      <FilterBar filters={filters} onToggle={toggleFilter} />

      <main className="px-5 pb-16">
        <Gallery images={filteredImages} loading={loading} onSelect={setSelectedImage} />
      </main>

      {selectedImage && (
        <ImageDetail image={selectedImage} onClose={() => setSelectedImage(null)} />
      )}

      {showUpload && (
        <UploadModal
          initialFile={pastedFile}
          onClose={() => { setShowUpload(false); setPastedFile(null); }}
          onUploaded={(img) => {
            setImages((prev) => [img, ...prev]);
            setShowUpload(false);
            setPastedFile(null);
          }}
        />
      )}
    </div>
  );
}
