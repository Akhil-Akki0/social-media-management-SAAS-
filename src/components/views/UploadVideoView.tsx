import React, { useRef, useState } from 'react';
import type { PlatformId, VideoItem } from '../../types';
import {
  DEFAULT_COPY,
  createSampleVideoFile,
  formatDuration,
  formatFileSize,
} from '../../utils/storage';

interface UploadVideoViewProps {
  defaultPlatforms: PlatformId[];
  onSaveVideo: (video: VideoItem, file: File, sessionUrl: string, goToAiStudio: boolean) => Promise<void>;
}

const ALL_PLATFORMS: { id: PlatformId; label: string; icon: string; hint: string }[] = [
  { id: 'youtube', label: 'YouTube', icon: 'smart_display', hint: 'Long-form & Shorts' },
  { id: 'instagram', label: 'Instagram', icon: 'photo_camera', hint: 'Reels & hashtags' },
  { id: 'facebook', label: 'Facebook', icon: 'public', hint: 'Page video & Reels' },
];

export function UploadVideoView({ defaultPlatforms, onSaveVideo }: UploadVideoViewProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [durationSeconds, setDurationSeconds] = useState<number>(0);
  const [dimensions, setDimensions] = useState<{ width: number; height: number }>({
    width: 0,
    height: 0,
  });
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [platforms, setPlatforms] = useState<PlatformId[]>(defaultPlatforms);
  const [isDragging, setIsDragging] = useState(false);
  const [creatingSample, setCreatingSample] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleFileChosen = (file: File) => {
    setError('');
    if (!file.type.startsWith('video/')) {
      setError('Please select a valid video file (MP4, WebM, MOV, etc.).');
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }

    const url = URL.createObjectURL(file);
    setSelectedFile(file);
    setPreviewUrl(url);
    const baseName = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ');
    setTitle((prev) => prev || baseName);

    const probe = document.createElement('video');
    probe.preload = 'metadata';
    probe.onloadedmetadata = () => {
      setDurationSeconds(Number.isFinite(probe.duration) ? probe.duration : 0);
      setDimensions({ width: probe.videoWidth || 0, height: probe.videoHeight || 0 });
    };
    probe.src = url;
  };

  const handleUseSample = async () => {
    setError('');
    setCreatingSample(true);
    try {
      const sample = await createSampleVideoFile();
      handleFileChosen(sample);
      setTitle('Toclks Studio Walkthrough');
      setNotes(
        'Short product walkthrough demonstrating single-upload workflow, AI copy drafting, and multi-platform scheduling.'
      );
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to create sample video.');
    } finally {
      setCreatingSample(false);
    }
  };

  const togglePlatform = (id: PlatformId) => {
    setPlatforms((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSave = async (goToAiStudio: boolean) => {
    if (!selectedFile) {
      setError('Select a video file first before saving.');
      return;
    }
    if (!title.trim()) {
      setError('Please enter a working title for this video.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const id = `vid_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const item: VideoItem = {
        id,
        title: title.trim(),
        fileName: selectedFile.name,
        fileSizeBytes: selectedFile.size,
        durationSeconds,
        width: dimensions.width,
        height: dimensions.height,
        mimeType: selectedFile.type || 'video/mp4',
        createdAt: new Date().toISOString(),
        status: 'draft',
        platforms,
        notes: notes.trim(),
        hasLocalBlob: true,
        copy: { ...DEFAULT_COPY },
      };

      await onSaveVideo(item, selectedFile, previewUrl, goToAiStudio);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save video.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        {/* Left: Video Dropzone & Live Local Player */}
        <section className="xl:col-span-2 rounded-xl bg-light-surface-container-lowest/82 dark:bg-dark-surface-container/80 backdrop-blur-xl border border-light-outline-variant/45 dark:border-dark-outline-variant/55 p-5 sm:p-6 shadow-[0_12px_32px_-12px_var(--theme-glow)] flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                Local Video Selection
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Select a video once from Windows or Android to inspect metadata and preview locally
              </p>
            </div>
            <button
              type="button"
              onClick={handleUseSample}
              disabled={creatingSample}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant/60 dark:border-dark-outline-variant text-light-primary dark:text-dark-primary font-label text-label-md hover:bg-pastel-purple/45 transition-colors whitespace-nowrap disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-[18px]">movie</span>
              <span>{creatingSample ? 'Generating clip...' : 'Try Sample Clip'}</span>
            </button>
          </div>

          {!selectedFile ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                const dropped = e.dataTransfer.files?.[0];
                if (dropped) handleFileChosen(dropped);
              }}
              className={`rounded-lg border-2 border-dashed px-6 py-12 flex flex-col items-center text-center gap-3.5 transition-colors ${
                isDragging
                  ? 'border-light-primary bg-pastel-purple/40'
                  : 'border-light-outline-variant/75 dark:border-dark-outline-variant bg-light-surface-container-low/65 dark:bg-dark-surface-container-low/70'
              }`}
            >
              <div className="w-14 h-14 rounded-full bg-pastel-purple/80 text-light-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-[28px]">cloud_upload</span>
              </div>
              <div className="flex flex-col gap-1 max-w-md">
                <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                  Drop your video file here
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Supports MP4, WebM, and MOV. Videos stay locally in your browser workspace for
                  instant playback.
                </p>
              </div>
              <label className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-md bg-light-primary hover:bg-light-primary-container text-light-on-primary shadow-[0_10px_24px_-8px_var(--theme-glow-strong)] cursor-pointer transition-colors whitespace-nowrap">
                <span className="material-symbols-outlined text-[18px]">folder_open</span>
                <span className="font-label text-label-lg">Select Video File</span>
                <input
                  ref={inputRef}
                  type="file"
                  accept="video/*"
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleFileChosen(file);
                  }}
                />
              </label>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="w-full aspect-video rounded-lg overflow-hidden bg-light-inverse-surface dark:bg-dark-surface-container-lowest border border-light-outline-variant/45 dark:border-dark-outline-variant/60">
                <video
                  src={previewUrl}
                  controls
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-light-surface-container-low/80 dark:bg-dark-surface-container-low border border-light-outline-variant/40 dark:border-dark-outline-variant/50 px-4 py-3">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  <span className="font-semibold truncate max-w-[240px]">{selectedFile.name}</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatDuration(durationSeconds)}</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatFileSize(selectedFile.size)}</span>
                  {dimensions.width > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>
                        {dimensions.width}×{dimensions.height}
                      </span>
                    </>
                  )}
                </div>
                <label className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline cursor-pointer whitespace-nowrap">
                  Replace file
                  <input
                    type="file"
                    accept="video/*"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFileChosen(file);
                    }}
                  />
                </label>
              </div>
            </div>
          )}
        </section>

        {/* Right: Metadata & Target Platforms */}
        <section className="xl:col-span-1 rounded-xl bg-light-surface-container-lowest/82 dark:bg-dark-surface-container/80 backdrop-blur-xl border border-light-outline-variant/45 dark:border-dark-outline-variant/55 p-5 sm:p-6 shadow-[0_12px_32px_-12px_var(--theme-glow)] flex flex-col gap-5">
          <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
            Video Details
          </h2>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Working Title
            </span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Behind the scenes of our studio setup"
              className="h-11 px-3.5 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/60 dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline font-body text-body-md focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-pastel-purple"
            />
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Video Summary &amp; Key Talking Points
            </span>
            <textarea
              rows={4}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Describe what happens in the video so AI Studio can craft accurate titles, captions, and hashtags..."
              className="p-3.5 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/60 dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline font-body text-body-md focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-pastel-purple resize-y"
            />
          </label>

          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Target Platforms
            </span>
            <div className="flex flex-col gap-2">
              {ALL_PLATFORMS.map((p) => {
                const active = platforms.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => togglePlatform(p.id)}
                    aria-pressed={active}
                    className={`rounded-lg px-3.5 py-2.5 border flex items-center justify-between gap-3 transition-colors ${
                      active
                        ? 'bg-pastel-purple/65 dark:bg-dark-primary/20 border-light-primary/50 dark:border-dark-primary/60 text-light-primary dark:text-dark-primary'
                        : 'bg-light-surface-container-low/60 dark:bg-dark-surface-container-low border-light-outline-variant/45 dark:border-dark-outline-variant/50 text-light-on-surface-variant dark:text-dark-on-surface-variant'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="material-symbols-outlined text-[18px]">{p.icon}</span>
                      <div className="text-left">
                        <div className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                          {p.label}
                        </div>
                        <div className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                          {p.hint}
                        </div>
                      </div>
                    </div>
                    <span className="material-symbols-outlined text-[20px]">
                      {active ? 'check_box' : 'check_box_outline_blank'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-md bg-light-error-container dark:bg-dark-error-container px-3.5 py-2.5 text-light-on-error-container dark:text-dark-on-error-container font-body text-body-sm"
            >
              {error}
            </div>
          )}

          <div className="flex flex-col gap-2.5 pt-1">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave(true)}
              className="h-11 px-5 rounded-md bg-light-primary hover:bg-light-primary-container text-light-on-primary font-label text-label-lg shadow-[0_10px_24px_-8px_var(--theme-glow-strong)] transition-colors whitespace-nowrap disabled:opacity-60 inline-flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
              <span>{saving ? 'Saving...' : 'Save & Open AI Studio'}</span>
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave(false)}
              className="h-10 px-5 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-high border border-light-outline-variant/60 dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low transition-colors font-label text-label-md whitespace-nowrap disabled:opacity-60"
            >
              Save to Content Library
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
