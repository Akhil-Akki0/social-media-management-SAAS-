import React, { useEffect, useMemo, useState } from 'react';
import type { PlatformId, ScheduledPost, VideoItem } from '../../types';
import { getPlatformLabel } from '../../utils/storage';

interface SchedulerViewProps {
  videos: VideoItem[];
  scheduledPosts: ScheduledPost[];
  preselectedVideoId: string | null;
  onSchedulePost: (post: Omit<ScheduledPost, 'id' | 'status'>) => void;
  onPublishPost: (postId: string) => void;
  onDeletePost: (postId: string) => void;
  onUploadClick: () => void;
}

function toIsoDate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function SchedulerView({
  videos,
  scheduledPosts,
  preselectedVideoId,
  onSchedulePost,
  onPublishPost,
  onDeletePost,
  onUploadClick,
}: SchedulerViewProps) {
  const today = useMemo(() => new Date(), []);
  const [calendarMode, setCalendarMode] = useState<'month' | 'week'>('month');
  const [cursorDate, setCursorDate] = useState<Date>(() => new Date());

  const [selectedVideoId, setSelectedVideoId] = useState<string>(
    preselectedVideoId || videos[0]?.id || ''
  );
  const [scheduledDate, setScheduledDate] = useState<string>(toIsoDate(today));
  const [scheduledTime, setScheduledTime] = useState<string>('14:00');
  const [platforms, setPlatforms] = useState<PlatformId[]>(['youtube', 'instagram']);
  const [error, setError] = useState('');

  useEffect(() => {
    if (preselectedVideoId) {
      setSelectedVideoId(preselectedVideoId);
      const vid = videos.find((v) => v.id === preselectedVideoId);
      if (vid && vid.platforms.length > 0) setPlatforms(vid.platforms);
    } else if (!selectedVideoId && videos[0]) {
      setSelectedVideoId(videos[0].id);
    }
  }, [preselectedVideoId, videos, selectedVideoId]);

  const calendarDays = useMemo(() => {
    if (calendarMode === 'week') {
      const start = new Date(cursorDate);
      start.setDate(start.getDate() - start.getDay());
      return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(start);
        d.setDate(start.getDate() + i);
        return { date: d, inCurrentMonth: true };
      });
    }

    const year = cursorDate.getFullYear();
    const month = cursorDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const startOffset = firstDay.getDay();
    const gridStart = new Date(year, month, 1 - startOffset);

    return Array.from({ length: 35 }, (_, i) => {
      const d = new Date(gridStart);
      d.setDate(gridStart.getDate() + i);
      return { date: d, inCurrentMonth: d.getMonth() === month };
    });
  }, [cursorDate, calendarMode]);

  const shiftPeriod = (direction: -1 | 1) => {
    const next = new Date(cursorDate);
    if (calendarMode === 'week') {
      next.setDate(next.getDate() + direction * 7);
    } else {
      next.setMonth(next.getMonth() + direction);
    }
    setCursorDate(next);
  };

  const togglePlatform = (p: PlatformId) => {
    setPlatforms((prev) => (prev.includes(p) ? prev.filter((item) => item !== p) : [...prev, p]));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const video = videos.find((v) => v.id === selectedVideoId);
    if (!video) {
      setError('Upload or select a video before scheduling a post.');
      return;
    }
    if (platforms.length === 0) {
      setError('Select at least one target platform.');
      return;
    }
    if (!scheduledDate) {
      setError('Choose a valid publish date.');
      return;
    }

    onSchedulePost({
      videoId: video.id,
      videoTitle: video.title,
      platforms,
      scheduledDate,
      scheduledTime,
    });
  };

  const monthHeading = cursorDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const sortedPosts = [...scheduledPosts].sort((a, b) =>
    `${a.scheduledDate}T${a.scheduledTime}`.localeCompare(`${b.scheduledDate}T${b.scheduledTime}`)
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        {/* Calendar Grid */}
        <section className="xl:col-span-2 rounded-xl bg-light-surface-container-lowest/82 dark:bg-dark-surface-container/80 backdrop-blur-xl border border-light-outline-variant/45 dark:border-dark-outline-variant/55 p-5 sm:p-6 shadow-[0_12px_32px_-12px_var(--theme-glow)] flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                {monthHeading}
              </h2>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => shiftPeriod(-1)}
                  aria-label="Previous period"
                  className="w-8 h-8 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant/50 flex items-center justify-center text-light-on-surface dark:text-dark-on-surface"
                >
                  <span className="material-symbols-outlined text-[18px]">chevron_left</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCursorDate(new Date())}
                  className="h-8 px-2.5 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant/50 font-label text-label-sm text-light-on-surface dark:text-dark-on-surface"
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => shiftPeriod(1)}
                  aria-label="Next period"
                  className="w-8 h-8 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant/50 flex items-center justify-center text-light-on-surface dark:text-dark-on-surface"
                >
                  <span className="material-symbols-outlined text-[18px]">chevron_right</span>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-1 p-1 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant/40 dark:border-dark-outline-variant/50">
              <button
                type="button"
                onClick={() => setCalendarMode('month')}
                className={`px-3 py-1 rounded-md font-label text-label-md transition-colors ${
                  calendarMode === 'month'
                    ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary shadow-sm'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                Month
              </button>
              <button
                type="button"
                onClick={() => setCalendarMode('week')}
                className={`px-3 py-1 rounded-md font-label text-label-md transition-colors ${
                  calendarMode === 'week'
                    ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary shadow-sm'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                Week
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 text-center">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <div
                key={day}
                className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant py-1"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {calendarDays.map(({ date, inCurrentMonth }) => {
              const iso = toIsoDate(date);
              const isSelected = iso === scheduledDate;
              const isToday = iso === toIsoDate(today);
              const dayPosts = scheduledPosts.filter((p) => p.scheduledDate === iso);

              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => setScheduledDate(iso)}
                  className={`min-h-[68px] sm:min-h-[86px] p-1.5 sm:p-2 rounded-lg border text-left flex flex-col justify-between transition-colors ${
                    isSelected
                      ? 'bg-pastel-purple/55 dark:bg-dark-primary/20 border-light-primary dark:border-dark-primary'
                      : inCurrentMonth
                        ? 'bg-light-surface-container-low/55 dark:bg-dark-surface-container-low/70 border-light-outline-variant/40 dark:border-dark-outline-variant/50 hover:border-light-primary/50'
                        : 'bg-light-surface-container-low/25 dark:bg-dark-surface-container-lowest/40 border-light-outline-variant/25 opacity-60'
                  }`}
                >
                  <span
                    className={`font-mono text-mono-sm tabular-nums ${
                      isToday
                        ? 'text-light-primary dark:text-dark-primary font-semibold'
                        : 'text-light-on-surface dark:text-dark-on-surface'
                    }`}
                  >
                    {date.getDate()}
                  </span>

                  <div className="flex flex-col gap-1 w-full overflow-hidden">
                    {dayPosts.slice(0, 2).map((post) => (
                      <div
                        key={post.id}
                        className={`px-1.5 py-0.5 rounded text-[10px] leading-tight truncate font-label ${
                          post.status === 'published'
                            ? 'bg-pastel-mint text-success'
                            : 'bg-pastel-cyan text-light-secondary'
                        }`}
                      >
                        {post.scheduledTime} {post.videoTitle}
                      </div>
                    ))}
                    {dayPosts.length > 2 && (
                      <span className="font-label text-[10px] text-light-on-surface-variant">
                        +{dayPosts.length - 2} more
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Right: Schedule Form + Queue */}
        <div className="xl:col-span-1 flex flex-col gap-6">
          <section className="rounded-xl bg-light-surface-container-lowest/82 dark:bg-dark-surface-container/80 backdrop-blur-xl border border-light-outline-variant/45 dark:border-dark-outline-variant/55 p-5 sm:p-6 shadow-[0_12px_32px_-12px_var(--theme-glow)] flex flex-col gap-4">
            <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
              Schedule Release
            </h2>

            {videos.length === 0 ? (
              <div className="rounded-lg bg-light-surface-container-low/65 dark:bg-dark-surface-container-low border border-dashed border-light-outline-variant/70 p-4 flex flex-col items-center text-center gap-2.5">
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Upload a video first to queue it on your calendar.
                </p>
                <button
                  type="button"
                  onClick={onUploadClick}
                  className="h-9 px-4 rounded-md bg-light-primary text-light-on-primary font-label text-label-md"
                >
                  Upload Video
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                    Video
                  </span>
                  <select
                    value={selectedVideoId}
                    onChange={(e) => setSelectedVideoId(e.target.value)}
                    className="h-10 px-3 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/60 dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md"
                  >
                    {videos.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.title}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                      Date
                    </span>
                    <input
                      type="date"
                      value={scheduledDate}
                      onChange={(e) => setScheduledDate(e.target.value)}
                      className="h-10 px-3 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/60 dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-mono text-mono-sm"
                    />
                  </label>
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                      Time
                    </span>
                    <input
                      type="time"
                      value={scheduledTime}
                      onChange={(e) => setScheduledTime(e.target.value)}
                      className="h-10 px-3 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/60 dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-mono text-mono-sm"
                    />
                  </label>
                </div>

                <div className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
                    Platforms
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {(['youtube', 'instagram', 'facebook'] as PlatformId[]).map((p) => {
                      const active = platforms.includes(p);
                      return (
                        <button
                          key={p}
                          type="button"
                          onClick={() => togglePlatform(p)}
                          className={`h-9 px-2 rounded-md border font-label text-label-sm transition-colors ${
                            active
                              ? 'bg-pastel-purple/75 dark:bg-dark-primary/20 border-light-primary/60 text-light-primary dark:text-dark-primary'
                              : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant/45 text-light-on-surface-variant'
                          }`}
                        >
                          {getPlatformLabel(p)}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="rounded-md bg-light-error-container px-3 py-2 text-light-on-error-container font-body text-body-sm"
                  >
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  className="h-10 px-4 rounded-md bg-light-primary hover:bg-light-primary-container text-light-on-primary font-label text-label-lg transition-colors whitespace-nowrap"
                >
                  Queue Release
                </button>
              </form>
            )}
          </section>

          <section className="rounded-xl bg-light-surface-container-lowest/82 dark:bg-dark-surface-container/80 backdrop-blur-xl border border-light-outline-variant/45 dark:border-dark-outline-variant/55 p-5 sm:p-6 shadow-[0_12px_32px_-12px_var(--theme-glow)] flex flex-col gap-4">
            <h3 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
              Publishing Queue
            </h3>

            {sortedPosts.length === 0 ? (
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                No scheduled posts yet. Pick a date on the calendar to queue your first release.
              </p>
            ) : (
              <div className="flex flex-col divide-y divide-light-outline-variant/35 dark:divide-dark-outline-variant/45">
                {sortedPosts.map((post) => (
                  <div key={post.id} className="py-3 first:pt-0 last:pb-0 flex flex-col gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                          {post.videoTitle}
                        </div>
                        <div className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                          {post.scheduledDate} · {post.scheduledTime} ·{' '}
                          {post.platforms.map((p) => getPlatformLabel(p)).join(', ')}
                        </div>
                      </div>
                      <span
                        className={`font-label text-label-sm capitalize shrink-0 ${
                          post.status === 'published'
                            ? 'text-success dark:text-pastel-mint'
                            : 'text-light-secondary dark:text-dark-secondary'
                        }`}
                      >
                        {post.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {post.status === 'scheduled' && (
                        <button
                          type="button"
                          onClick={() => onPublishPost(post.id)}
                          className="h-8 px-3 rounded-md bg-pastel-mint text-success font-label text-label-sm hover:opacity-90 transition-opacity"
                        >
                          Mark Published
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeletePost(post.id)}
                        className="h-8 px-3 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error font-label text-label-sm transition-colors"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
