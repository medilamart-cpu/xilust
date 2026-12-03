"use client";
import React, { useState, useEffect } from 'react';
import { X, Upload, Sparkles } from 'lucide-react';
import { CATEGORIES, VideoCategory, VideoItem, ArtworkVariant } from '../../data/pimp-catalog';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPublish: (video: VideoItem) => void;
}

const ARTWORK_OPTIONS: { id: ArtworkVariant; label: string; palette: [string, string, string] }[] = [
  { id: 'anamorphic', label: 'Anamorphic Flare', palette: ['#1e1024', '#f261b8', '#4c1d57'] },
  { id: 'prism', label: 'Refraction Prism', palette: ['#181026', '#fb17a0', '#38bdf8'] },
  { id: 'waveform', label: 'Modular Waveform', palette: ['#161015', '#f261b8', '#fecb31'] },
  { id: 'orbit', label: 'Orbital Track', palette: ['#140d18', '#f261b8', '#2bc85a'] },
  { id: 'neon-drift', label: 'Neon Drift', palette: ['#1f0d22', '#fb17a0', '#6366f1'] },
];

export const UploadModal: React.FC<UploadModalProps> = ({ isOpen, onClose, onPublish }) => {
  const [title, setTitle] = useState('');
  const [creator, setCreator] = useState('');
  const [category, setCategory] = useState<Exclude<VideoCategory, 'All'>>('Cinematography');
  const [duration, setDuration] = useState('06:30');
  const [is4K, setIs4K] = useState(true);
  const [artworkIdx, setArtworkIdx] = useState(0);
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !creator.trim()) return;
    const art = ARTWORK_OPTIONS[artworkIdx];
    const cleanHandle = '@' + creator.trim().toLowerCase().replace(/[^a-z0-9]/g, '');

    onPublish({
      id: `vid-custom-${Date.now()}`,
      title: title.trim(),
      creator: creator.trim(),
      creatorHandle: cleanHandle || '@creator',
      duration: duration.trim() || '05:00',
      is4K,
      views: 1,
      likes: 1,
      age: 'Just now',
      category,
      artwork: art.id,
      palette: art.palette,
      description:
        description.trim() ||
        'Original creator reel published directly to PlumReel with zero ads and full 4K playback.',
    });

    setTitle('');
    setCreator('');
    setDescription('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label="Upload a Video"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[600px] max-h-[92vh] overflow-y-auto rounded-t-[28px] sm:rounded-[30px] bg-[var(--pb-bg-elevated)] border-t sm:border border-[var(--pb-border)] px-5 pt-3 pb-7 sm:p-8 sm:my-auto pb-safe"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 rounded-full bg-[var(--pb-border-strong)] mx-auto mb-3 sm:hidden" aria-hidden="true" />

        <button
          type="button"
          onClick={onClose}
          aria-label="Close upload dialog"
          className="absolute top-4 sm:top-5 right-4 sm:right-5 w-10 h-10 sm:w-9 sm:h-9 rounded-full bg-[var(--pb-surface)] hover:bg-[var(--pb-accent)] text-[var(--pb-text-primary)] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-3 mb-5 pr-10">
          <span className="w-11 h-11 rounded-full bg-[var(--pb-accent)] text-white flex items-center justify-center shrink-0">
            <Upload className="w-5 h-5" />
          </span>
          <div>
            <h2 className="font-display text-2xl sm:text-[28px] leading-none text-[var(--pb-text-primary)]">
              Upload Video
            </h2>
            <p className="text-xs text-[var(--pb-text-muted)] mt-1">
              Publish an original film or motion reel directly to the catalog
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-[var(--pb-text-tertiary)] mb-1.5">
              Video Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Dusk Over Kyoto — 65mm Anamorphic Study"
              className="w-full h-11 sm:h-10 px-4 rounded-[30px] text-sm bg-[var(--pb-input-bg)] text-[var(--pb-text-primary)] placeholder:text-[var(--pb-text-muted)] border border-[var(--pb-border)] focus:border-[var(--pb-accent)] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[var(--pb-text-tertiary)] mb-1.5">
                Creator / Studio Name
              </label>
              <input
                type="text"
                required
                value={creator}
                onChange={(e) => setCreator(e.target.value)}
                placeholder="e.g. Hana Sato"
                className="w-full h-11 sm:h-10 px-4 rounded-[30px] text-sm bg-[var(--pb-input-bg)] text-[var(--pb-text-primary)] placeholder:text-[var(--pb-text-muted)] border border-[var(--pb-border)] focus:border-[var(--pb-accent)] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--pb-text-tertiary)] mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Exclude<VideoCategory, 'All'>)}
                className="w-full h-11 sm:h-10 px-4 rounded-[30px] text-sm bg-[var(--pb-surface)] text-[var(--pb-text-primary)] border border-[var(--pb-border)] focus:border-[var(--pb-accent)] focus:outline-none"
              >
                {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[var(--pb-text-tertiary)] mb-1.5">
                Duration
              </label>
              <input
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="06:30"
                className="w-full h-11 sm:h-10 px-4 rounded-[30px] text-sm bg-[var(--pb-input-bg)] text-[var(--pb-text-primary)] border border-[var(--pb-border)] focus:border-[var(--pb-accent)] focus:outline-none tabular-nums"
              />
            </div>

            <div className="flex items-end">
              <button
                type="button"
                onClick={() => setIs4K((prev) => !prev)}
                className={`w-full h-11 sm:h-10 px-4 rounded-[30px] text-xs font-bold border transition-colors cursor-pointer flex items-center justify-center gap-2 ${
                  is4K
                    ? 'bg-[var(--pb-accent-tint)] border-[var(--pb-accent)] text-[var(--pb-accent)]'
                    : 'bg-[var(--pb-input-bg)] border-[var(--pb-border)] text-[var(--pb-text-muted)]'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{is4K ? '4K Ultra HD Enabled' : 'Standard 1080p'}</span>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--pb-text-tertiary)] mb-1.5">
              Cover Visual Style
            </label>
            <div className="flex flex-wrap gap-2">
              {ARTWORK_OPTIONS.map((opt, idx) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setArtworkIdx(idx)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-[40px] text-xs font-bold transition-colors cursor-pointer ${
                    artworkIdx === idx
                      ? 'bg-[var(--pb-accent)] text-white'
                      : 'bg-[var(--pb-surface)] text-[var(--pb-text-primary)] hover:bg-[var(--pb-surface-hover)]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--pb-text-tertiary)] mb-1.5">
              Description (optional)
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Camera gear, lenses, or audio notes..."
              className="w-full p-3.5 rounded-2xl text-sm bg-[var(--pb-input-bg)] text-[var(--pb-text-primary)] placeholder:text-[var(--pb-text-muted)] border border-[var(--pb-border)] focus:border-[var(--pb-accent)] focus:outline-none resize-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="h-11 sm:h-10 px-5 rounded-[40px] text-sm font-bold bg-[var(--pb-surface)] hover:bg-[var(--pb-surface-hover)] text-[var(--pb-text-primary)] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 sm:flex-none h-11 sm:h-10 px-6 rounded-[40px] text-sm font-bold bg-[var(--pb-accent)] hover:bg-[var(--pb-accent-hover)] text-white transition-colors cursor-pointer"
            >
              Publish to Homepage
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
