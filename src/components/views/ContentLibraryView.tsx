import { useMemo, useState } from 'react';
import type { PlatformId, VideoItem, VideoStatus } from '../../types';
import { formatDuration, formatFileSize, getPlatformLabel } from '../../utils/storage';

interface ContentLibraryViewProps {
  videos: VideoItem[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onUploadClick: () => void;
  onPreviewVideo: (video: VideoItem) => void;
  onOpenAiStudio: (videoId: string) => void;
  onOpenScheduler: (videoId: string) => void;
  onDeleteVideo: (videoId: string) => void;
}

const STATUS_TABS: { id: 'all' | VideoStatus; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'draft', label: 'Draft' },
  { id: 'ready', label: 'Ready' },
  { id: 'scheduled', label: 'Scheduled' },
  { id: 'published', label: 'Published' },
];

export function ContentLibraryView({
  videos,
  searchQuery,
  onSearchChange,
  onUploadClick,
  onPreviewVideo,
  onOpenAiStudio,
  onOpenScheduler,
  onDeleteVideo,
}: ContentLibraryViewProps) {
  const [statusFilter, setStatusFilter] = useState<'all' | VideoStatus>('all');
  const [platformFilter, setPlatformFilter] = useState<'all' | PlatformId>('all');

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return videos.filter((v) => {
      if (statusFilter !== 'all' && v.status !== statusFilter) return false;
      if (platformFilter !== 'all' && !v.platforms.includes(platformFilter)) return false;
      if (!q) return true;
      const haystack = [
        v.title,
        v.fileName,
        v.notes,
        v.copy.youtubeTitle,
        v.copy.instagramCaption,
        ...v.copy.instagramHashtags,
        ...v.copy.youtubeTags,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [videos, statusFilter, platformFilter, searchQuery]);

  return (
    <div className="flex flex-col gap-6">
      {/* Toolbar */}
      <section className="rounded-xl bg-light-surface-container-lowest/82 dark:bg-dark-surface-container/80 backdrop-blur-xl border border-light-outline-variant/45 dark:border-dark-outline-variant/55 p-4 sm:p-5 shadow-[0_12px_32px_-12px_var(--theme-glow)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant/40 dark:border-dark-outline-variant/50 overflow-x-auto">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-md font-label text-label-md transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === tab.id
                    ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary shadow-sm'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <select
            aria-label="Filter by platform"
            value={platformFilter}
            onChange={(e) => setPlatformFilter(e.target.value as 'all' | PlatformId)}
            className="h-10 px-3 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant/50 dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-md focus:outline-none focus:border-light-primary"
          >
            <option value="all">All Platforms</option>
            <option value="youtube">YouTube</option>
            <option value="instagram">Instagram</option>
            <option value="facebook">Facebook</option>
          </select>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Filter by title or hashtag..."
            className="md:hidden flex-1 h-10 px-3.5 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/60 dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md"
          />
          <button
            type="button"
            onClick={onUploadClick}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-md bg-light-primary hover:bg-light-primary-container text-light-on-primary font-label text-label-md transition-colors whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]">cloud_upload</span>
            <span>Add Video</span>
          </button>
        </div>
      </section>

      {/* Library Grid / Empty State */}
      {filtered.length === 0 ? (
        <section className="rounded-xl bg-light-surface-container-lowest/82 dark:bg-dark-surface-container/80 backdrop-blur-xl border border-light-outline-variant/45 dark:border-dark-outline-variant/55 p-8 sm:p-12 shadow-[0_12px_32px_-12px_var(--theme-glow)] flex flex-col items-center text-center gap-3">
          <div className="w-12 h-12 rounded-full bg-pastel-purple/80 text-light-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-[24px]">video_library</span>
          </div>
          <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
            {videos.length === 0 ? 'Your Content Library is empty' : 'No matching videos'}
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md">
            {videos.length === 0
              ? 'Upload your first local video to inspect metadata, generate platform copy, and queue posts.'
              : 'Try clearing your search query or switching status and platform filters.'}
          </p>
          {videos.length === 0 ? (
            <button
              type="button"
              onClick={onUploadClick}
              className="mt-1 inline-flex items-center gap-2 h-10 px-5 rounded-md bg-light-primary hover:bg-light-primary-container text-light-on-primary font-label text-label-lg transition-colors whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[18px]">cloud_upload</span>
              <span>Upload Video</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setStatusFilter('all');
                setPlatformFilter('all');
                onSearchChange('');
              }}
              className="mt-1 h-9 px-4 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant/60 text-light-primary dark:text-dark-primary font-label text-label-md"
            >
              Reset Filters
            </button>
          )}
        </section>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((video) => {
            const hasAiCopy = Boolean(
              video.copy.youtubeTitle || video.copy.instagramCaption || video.copy.facebookCopy
            );

            return (
              <article
                key={video.id}
                className="rounded-xl bg-light-surface-container-lowest/82 dark:bg-dark-surface-container/80 backdrop-blur-xl border border-light-outline-variant/45 dark:border-dark-outline-variant/55 p-5 shadow-[0_12px_32px_-12px_var(--theme-glow)] flex flex-col justify-between gap-4"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => onPreviewVideo(video)}
                      className="text-left font-title text-title-lg text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary line-clamp-2"
                    >
                      {video.title}
                    </button>
                    <button
                      type="button"
                      onClick={() => onPreviewVideo(video)}
                      aria-label={`Play ${video.title}`}
                      className="w-9 h-9 rounded-md bg-pastel-purple/80 text-light-primary flex items-center justify-center shrink-0 hover:bg-pastel-purple transition-colors"
                    >
                      <span className="material-symbols-outlined material-symbols-filled text-[20px]">
                        play_arrow
                      </span>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    <span className="capitalize font-medium text-light-primary dark:text-dark-primary">
                      {video.status}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{formatDuration(video.durationSeconds)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatFileSize(video.fileSizeBytes)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{hasAiCopy ? 'Copy ready' : 'Copy pending'}</span>
                  </div>

                  {video.notes && (
                    <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-2">
                      {video.notes}
                    </p>
                  )}

                  <div className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Channels:{' '}
                    {video.platforms.length > 0
                      ? video.platforms.map((p) => getPlatformLabel(p)).join(' · ')
                      : 'None'}
                  </div>
                </div>

                <div className="pt-3 border-t border-light-outline-variant/35 dark:border-dark-outline-variant/45 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenAiStudio(video.id)}
                      className="h-9 px-3 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant/55 dark:border-dark-outline-variant text-light-primary dark:text-dark-primary font-label text-label-md hover:bg-pastel-purple/40 transition-colors whitespace-nowrap"
                    >
                      AI Studio
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenScheduler(video.id)}
                      className="h-9 px-3 rounded-md bg-light-primary hover:bg-light-primary-container text-light-on-primary font-label text-label-md transition-colors whitespace-nowrap"
                    >
                      Schedule
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteVideo(video.id)}
                    aria-label={`Delete ${video.title}`}
                    className="w-9 h-9 rounded-md flex items-center justify-center text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error hover:bg-light-error-container/40 transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
