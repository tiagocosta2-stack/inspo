'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { X, Save, Loader2 } from 'lucide-react';
import { InspireItem } from '@/lib/types';
import { cn } from '@/lib/utils';

type Props = {
  item: InspireItem;
  onClose: () => void;
  onSaved: (item: InspireItem) => void;
};

export default function EditModal({ item, onClose, onSaved }: Props) {
  const [title, setTitle] = useState(item.title);
  const [product, setProduct] = useState(item.product);
  const [section, setSection] = useState<'inspo' | 'our-work'>(item.section ?? 'inspo');
  const [githubRepo, setGithubRepo] = useState(item.githubRepo ?? '');
  const [prototypeUrl, setPrototypeUrl] = useState(item.prototypeUrl ?? item.repoMeta?.homepage ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    if (!title.trim()) { setError('Title is required'); return; }
    setError(null);
    setSaving(true);
    try {
      const updated: InspireItem = {
        ...item,
        title: title.trim(),
        product: product.trim(),
        section,
        githubRepo: section === 'our-work' && githubRepo.trim() ? githubRepo.trim() : undefined,
        prototypeUrl: prototypeUrl.trim() || undefined,
      };
      const res = await fetch('/api/metadata', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      });
      if (!res.ok) throw new Error('Failed to save');
      onSaved(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed');
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={!saving ? onClose : undefined} />

      <div className="relative z-10 flex w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-white/[0.1] bg-[#141414]">
        <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
          <h2 className="text-[14px] font-semibold text-white">Edit</h2>
          <Button size="icon" variant="ghost" onClick={onClose} disabled={saving}
            className="h-7 w-7 text-white/40 hover:text-white hover:bg-white/10">
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="px-6 py-5 space-y-4">
          {/* Thumbnail */}
          <div className="overflow-hidden rounded-xl bg-black/40">
            {item.mediaType === 'video' ? (
              <video src={item.url} muted className="max-h-48 w-full object-contain" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={item.url} alt={item.title} className="max-h-48 w-full object-contain" />
            )}
          </div>

          <div className="space-y-1.5">
            <Label className="text-[12px] text-white/50">Title *</Label>
            <Input value={title} onChange={(e) => setTitle(e.target.value)} disabled={saving}
              className="border-white/[0.1] bg-white/[0.04] text-white placeholder:text-white/20 focus-visible:ring-white/20" />
          </div>

          <div className="space-y-1.5">
            <Label className="text-[12px] text-white/50">Product</Label>
            <Input value={product} onChange={(e) => setProduct(e.target.value)} disabled={saving}
              placeholder="e.g. Airbnb, Notion"
              className="border-white/[0.1] bg-white/[0.04] text-white placeholder:text-white/20 focus-visible:ring-white/20" />
          </div>

          <div className="flex items-center justify-between">
            <Label className="text-[12px] text-white/50">My work</Label>
            <button
              type="button"
              onClick={() => setSection(section === 'inspo' ? 'our-work' : 'inspo')}
              disabled={saving}
              className={cn(
                'relative h-[26px] w-[46px] rounded-full transition-colors duration-200',
                section === 'our-work' ? 'bg-[#FF6B2B]' : 'bg-white/20'
              )}
            >
              <span className={cn(
                'absolute top-[3px] h-5 w-5 rounded-full transition-transform duration-200',
                section === 'our-work' ? 'translate-x-[23px] bg-white' : 'translate-x-[3px] bg-white'
              )} />
            </button>
          </div>

          {section === 'our-work' && (
            <div className="space-y-1.5">
              <Label className="text-[12px] text-white/50">Github Repo <span className="text-white/25">(optional)</span></Label>
              <Input value={githubRepo} onChange={(e) => setGithubRepo(e.target.value)} disabled={saving}
                placeholder="e.g. github.com/org/repo"
                className="border-white/[0.1] bg-white/[0.04] text-white placeholder:text-white/20 focus-visible:ring-white/20" />
            </div>
          )}

          {section === 'our-work' && (
            <div className="space-y-1.5">
              <Label className="text-[12px] text-white/50">Prototype URL <span className="text-white/25">(optional)</span></Label>
              <Input value={prototypeUrl} onChange={(e) => setPrototypeUrl(e.target.value)} disabled={saving}
                placeholder="e.g. https://myapp.vercel.app"
                className="border-white/[0.1] bg-white/[0.04] text-white placeholder:text-white/20 focus-visible:ring-white/20" />
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-white/[0.08] px-6 py-4">
          {error ? <p className="text-[12px] text-red-400">{error}</p> : <span />}
          <Button onClick={handleSave} disabled={saving}
            className="gap-2 bg-white text-black hover:bg-white/90">
            {saving
              ? <><Loader2 className="h-3.5 w-3.5 animate-spin" /> Saving…</>
              : <><Save className="h-3.5 w-3.5" /> Save</>}
          </Button>
        </div>
      </div>
    </div>
  );
}
