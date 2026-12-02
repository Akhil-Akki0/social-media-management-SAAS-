import { useEffect, useState } from 'react';
import type { VideoItem } from '../types';
import { formatDuration, formatFileSize, getPlatformLabel, getVideoBlob } from '../utils/storage';

interface VideoPreviewModalProps {
  video: VideoItem | null;
  sessionUrls: Record<string, string>;
  onClose: () => void;
  onOpenAiStudio: (videoId: string) => void;
  onOpenScheduler: (videoId: string) => void;
}

export function VideoPreviewModal({
  video,
  sessionUrls,
  onClose,
  onOpenAiStudio,
  onOpenScheduler,
}: VideoPreviewModalProps) {
  const [resolvedUrl, setResolvedUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!video) {
      setResolvedUrl(null);
      return;
    }
    let revokedUrl: string | null = null;
    const direct = sessionUrls[video.id];
    if (direct) {
      setResolvedUrl(direct);
      return;
    }

    setLoading(true);
    getVideoBlob(video.id)
      .then((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob);
          revokedUrl = url;
          setResolvedUrl(url);
        } else {
          setResolvedUrl(null);
        }
      })
      .catch(() => {
        setResolvedUrl(null);
      })
      .finally(() => {
        setLoading(false);
      });

    return () => {
      if (revokedUrl) URL.revokeObjectURL(revokedUrl);
    };
  }, [video, sessionUrls]);

  useEffect(() => {
    if (!video) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [video, onClose]);

  if (!video) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-on-surface/50 dark:bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-preview-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl rounded-xl bg-light-surface-container-lowest/90 dark:bg-dark-surface-container/88 backdrop-blur-xl border border-light-outline-variant/55 dark:border-dark-outline-variant/65 p-5 sm:p-6 shadow-[0_24px_64px_-16px_var(--theme-glow-strong)] flex flex-col gap-4">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2
              id="video-preview-title"
              className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface truncate"
            >
              {video.title}
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {video.fileName} · {formatDuration(video.durationSeconds)} ·{' '}
              {formatFileSize(video.fileSizeBytes)}
              {video.width > 0 ? ` · ${video.width}×${video.height}` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="w-9 h-9 rounded-md flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high transition-colors shrink-0"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </div>

        <div className="w-full aspect-video rounded-lg overflow-hidden bg-light-inverse-surface dark:bg-dark-surface-container-lowest flex items-center justify-center border border-light-outline-variant/40 dark:border-dark-outline-variant/50">
          {loading ? (
            <span className="font-body text-body-md text-light-inverse-on-surface">
              Loading video preview...
            </span>
          ) : resolvedUrl ? (
            <video src={resolvedUrl} controls className="w-full h-full object-contain" />
          ) : (
            <div className="p-6 text-center flex flex-col items-center gap-2 text-light-inverse-on-surface">
              <span className="material-symbols-outlined text-[32px]">video_file</span>
              <p className="font-body text-body-sm max-w-sm">
                Local video file data is not in this browser session. Re-select the file in Upload
                Video to preview playback.
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Targets:{' '}
            {video.platforms.length > 0
              ? video.platforms.map((p) => getPlatformLabel(p)).join(' · ')
              : 'None selected'}
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAiStudio(video.id);
              }}
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant/60 dark:border-dark-outline-variant text-light-primary dark:text-dark-primary font-label text-label-md hover:bg-pastel-purple/50 transition-colors whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]">auto_awesome</span>
              <span>Draft AI Copy</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenScheduler(video.id);
              }}
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-md bg-light-primary hover:bg-light-primary-container text-light-on-primary font-label text-label-md transition-colors whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]">calendar_month</span>
              <span>Schedule</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
