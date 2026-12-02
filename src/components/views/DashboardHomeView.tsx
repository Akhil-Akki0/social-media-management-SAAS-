import type { ConnectedAccount, ScheduledPost, VideoItem } from '../../types';
import { formatDuration, formatFileSize, getPlatformLabel } from '../../utils/storage';

interface DashboardHomeViewProps {
  profileName: string;
  videos: VideoItem[];
  scheduledPosts: ScheduledPost[];
  accounts: ConnectedAccount[];
  onNavigateUpload: () => void;
  onNavigateAiStudio: (videoId?: string) => void;
  onNavigateLibrary: () => void;
  onNavigateScheduler: (videoId?: string) => void;
  onNavigateAccounts: () => void;
  onPreviewVideo: (video: VideoItem) => void;
}

export function DashboardHomeView({
  profileName,
  videos,
  scheduledPosts,
  accounts,
  onNavigateUpload,
  onNavigateAiStudio,
  onNavigateLibrary,
  onNavigateScheduler,
  onNavigateAccounts,
  onPreviewVideo,
}: DashboardHomeViewProps) {
  const totalVideos = videos.length;
  const publishedCount = videos.filter((v) => v.status === 'published').length;
  const scheduledCount = scheduledPosts.filter((p) => p.status === 'scheduled').length;
  const connectedCount = accounts.filter((a) => a.connected).length;

  const recentVideos = videos.slice(0, 4);
  const upcomingPosts = scheduledPosts
    .filter((p) => p.status === 'scheduled')
    .sort((a, b) => `${a.scheduledDate}T${a.scheduledTime}`.localeCompare(`${b.scheduledDate}T${b.scheduledTime}`))
    .slice(0, 4);

  const welcomeTitle = profileName.trim() ? `Welcome, ${profileName.trim()}` : 'Welcome to Toclks';

  return (
    <div className="flex flex-col gap-5 sm:gap-7">
      {/* Welcome Section */}
      <section
        aria-label="Welcome"
        className="rounded-xl bg-light-surface-container-lowest/78 dark:bg-dark-surface-container-low/80 backdrop-blur-xl border border-light-outline-variant/45 dark:border-dark-outline-variant/55 p-5 sm:p-7 shadow-[0_14px_36px_-14px_var(--theme-glow),inset_0_1px_0_rgba(255,255,255,0.95)] dark:shadow-[0_14px_36px_-14px_var(--theme-glow)] flex flex-col md:flex-row md:items-center justify-between gap-5 sm:gap-6"
      >
        <div className="flex flex-col gap-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 self-start text-light-primary dark:text-dark-primary">
            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
              auto_awesome
            </span>
            <span className="font-label text-label-sm">Multi-Platform Publishing</span>
          </div>
          <h2 className="font-display text-display-lg-mobile sm:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
            {welcomeTitle}
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
            Select a local video to preview, draft platform-specific copy in AI Studio, and
            schedule releases for YouTube, Instagram, and Facebook.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onNavigateUpload}
            className="inline-flex items-center justify-center gap-2 h-11 sm:h-10 px-5 rounded-md bg-light-primary text-light-on-primary shadow-[0_12px_28px_-8px_var(--theme-glow-strong),inset_0_1px_0_rgba(255,255,255,0.28)] hover:bg-light-primary-container active:scale-[0.98] transition-all whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              cloud_upload
            </span>
            <span className="font-label text-label-lg">Upload Video</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigateAiStudio()}
            className="inline-flex items-center justify-center gap-2 h-11 sm:h-10 px-5 rounded-md bg-light-surface-container-lowest/90 dark:bg-dark-surface-container-high border border-light-outline-variant/60 dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface shadow-[0_6px_16px_-6px_rgba(23,27,42,0.08),inset_0_1px_0_rgba(255,255,255,0.9)] dark:shadow-none hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-highest transition-colors whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary" aria-hidden="true">
              auto_awesome
            </span>
            <span className="font-label text-label-lg">Open AI Studio</span>
          </button>
        </div>
      </section>

      {/* Statistics Cards (2x2 on mobile, 4-col on xl) */}
      <section
        aria-label="Workspace statistics"
        className="grid grid-cols-2 xl:grid-cols-4 gap-3.5 sm:gap-5 items-stretch"
      >
        <article className="h-full rounded-xl bg-light-surface-container-lowest/82 dark:bg-dark-surface-container/80 backdrop-blur-xl border border-light-outline-variant/45 dark:border-dark-outline-variant/55 p-4 sm:p-5 shadow-[0_12px_32px_-12px_var(--theme-glow),inset_0_1px_0_rgba(255,255,255,0.9)] dark:shadow-[0_12px_32px_-12px_var(--theme-glow)] flex flex-col justify-between gap-3">
          <header className="flex items-center justify-between gap-2">
            <span className="font-title text-title-md text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap truncate">
              Total Videos
            </span>
            <div className="w-9 h-9 rounded-md bg-pastel-purple text-light-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[18px]">video_library</span>
            </div>
          </header>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {totalVideos}
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {totalVideos === 0 ? 'No uploads yet' : `${totalVideos} in library`}
            </span>
          </div>
        </article>

        <article className="h-full rounded-xl bg-light-surface-container-lowest/82 dark:bg-dark-surface-container/80 backdrop-blur-xl border border-light-outline-variant/45 dark:border-dark-outline-variant/55 p-4 sm:p-5 shadow-[0_12px_32px_-12px_var(--theme-glow),inset_0_1px_0_rgba(255,255,255,0.9)] dark:shadow-[0_12px_32px_-12px_var(--theme-glow)] flex flex-col justify-between gap-3">
          <header className="flex items-center justify-between gap-2">
            <span className="font-title text-title-md text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap truncate">
              Published Videos
            </span>
            <div className="w-9 h-9 rounded-md bg-pastel-mint text-success flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[18px]">check_circle</span>
            </div>
          </header>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {publishedCount}
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {publishedCount === 0 ? 'None published' : `${publishedCount} live`}
            </span>
          </div>
        </article>

        <article className="h-full rounded-xl bg-light-surface-container-lowest/82 dark:bg-dark-surface-container/80 backdrop-blur-xl border border-light-outline-variant/45 dark:border-dark-outline-variant/55 p-4 sm:p-5 shadow-[0_12px_32px_-12px_var(--theme-glow),inset_0_1px_0_rgba(255,255,255,0.9)] dark:shadow-[0_12px_32px_-12px_var(--theme-glow)] flex flex-col justify-between gap-3">
          <header className="flex items-center justify-between gap-2">
            <span className="font-title text-title-md text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap truncate">
              Scheduled Videos
            </span>
            <div className="w-9 h-9 rounded-md bg-pastel-cyan text-light-secondary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[18px]">schedule</span>
            </div>
          </header>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {scheduledCount}
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {scheduledCount === 0 ? 'None queued' : `${scheduledCount} queued`}
            </span>
          </div>
        </article>

        <article className="h-full rounded-xl bg-light-surface-container-lowest/82 dark:bg-dark-surface-container/80 backdrop-blur-xl border border-light-outline-variant/45 dark:border-dark-outline-variant/55 p-4 sm:p-5 shadow-[0_12px_32px_-12px_var(--theme-glow),inset_0_1px_0_rgba(255,255,255,0.9)] dark:shadow-[0_12px_32px_-12px_var(--theme-glow)] flex flex-col justify-between gap-3">
          <header className="flex items-center justify-between gap-2">
            <span className="font-title text-title-md text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap truncate">
              Connected Platforms
            </span>
            <div className="w-9 h-9 rounded-md bg-pastel-pink text-light-tertiary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[18px]">hub</span>
            </div>
          </header>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {connectedCount} / 3
            </span>
            <button
              type="button"
              onClick={onNavigateAccounts}
              className="font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline"
            >
              {connectedCount === 0 ? 'Connect channels' : 'Manage'}
            </button>
          </div>
        </article>
      </section>

      {/* Main Content Split: Recent Uploads + Right Rail */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        {/* Recent Uploads (2 columns) */}
        <section
          aria-label="Recent uploads"
          className="xl:col-span-2 rounded-xl bg-light-surface-container-lowest/82 dark:bg-dark-surface-container/80 backdrop-blur-xl border border-light-outline-variant/45 dark:border-dark-outline-variant/55 p-5 sm:p-6 shadow-[0_12px_32px_-12px_var(--theme-glow),inset_0_1px_0_rgba(255,255,255,0.9)] dark:shadow-[0_12px_32px_-12px_var(--theme-glow)] flex flex-col gap-5"
        >
          <header className="flex items-center justify-between gap-4">
            <div className="flex flex-col gap-0.5">
              <h3 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                Recent Uploads
              </h3>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Your locally selected videos and publishing status
              </p>
            </div>
            <button
              type="button"
              onClick={onNavigateLibrary}
              className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline shrink-0 whitespace-nowrap"
            >
              Content Library
            </button>
          </header>

          {recentVideos.length === 0 ? (
            <div className="rounded-lg bg-light-surface-container-low/65 dark:bg-dark-surface-container-low/70 border border-dashed border-light-outline-variant/70 dark:border-dark-outline-variant px-6 py-10 sm:py-12 flex flex-col items-center text-center gap-3">
              <div className="w-12 h-12 rounded-full bg-pastel-purple/80 text-light-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-[24px]">video_file</span>
              </div>
              <div className="flex flex-col gap-1 max-w-md">
                <h4 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                  No videos uploaded yet.
                </h4>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                  Select a video file from your device to preview it and prepare titles,
                  descriptions, and hashtags.
                </p>
              </div>
              <button
                type="button"
                onClick={onNavigateUpload}
                className="mt-1 inline-flex items-center justify-center gap-2 h-10 px-5 rounded-md bg-light-surface-container-lowest/90 dark:bg-dark-surface-container-high border border-light-outline-variant/60 dark:border-dark-outline-variant text-light-primary dark:text-dark-primary shadow-[0_6px_16px_-6px_rgba(23,27,42,0.08)] hover:bg-pastel-purple/40 transition-colors whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  cloud_upload
                </span>
                <span className="font-label text-label-lg">Select Video File</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col divide-y divide-light-outline-variant/35 dark:divide-dark-outline-variant/40">
              {recentVideos.map((video) => (
                <div
                  key={video.id}
                  className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                    <button
                      type="button"
                      onClick={() => onPreviewVideo(video)}
                      aria-label={`Preview ${video.title}`}
                      className="w-12 h-12 rounded-lg bg-pastel-purple/75 text-light-primary flex items-center justify-center shrink-0 hover:bg-pastel-purple transition-colors"
                    >
                      <span className="material-symbols-outlined material-symbols-filled text-[22px]">
                        play_arrow
                      </span>
                    </button>
                    <div className="min-w-0 flex flex-col gap-0.5">
                      <button
                        type="button"
                        onClick={() => onPreviewVideo(video)}
                        className="text-left font-title text-title-md text-light-on-surface dark:text-dark-on-surface hover:text-light-primary dark:hover:text-dark-primary truncate"
                      >
                        {video.title}
                      </button>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        <span>{formatDuration(video.durationSeconds)}</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatFileSize(video.fileSizeBytes)}</span>
                        <span aria-hidden="true">·</span>
                        <span className="capitalize">{video.status}</span>
                        {video.platforms.length > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{video.platforms.map((p) => getPlatformLabel(p)).join(', ')}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onNavigateAiStudio(video.id)}
                      className="h-9 px-3.5 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant/50 dark:border-dark-outline-variant text-light-primary dark:text-dark-primary font-label text-label-md hover:bg-pastel-purple/45 transition-colors whitespace-nowrap"
                    >
                      AI Copy
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigateScheduler(video.id)}
                      className="h-9 px-3.5 rounded-md bg-light-primary hover:bg-light-primary-container text-light-on-primary font-label text-label-md transition-colors whitespace-nowrap"
                    >
                      Schedule
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Right Column: Connected Platforms + Upcoming Posts */}
        <div className="xl:col-span-1 flex flex-col gap-6">
          {/* Connected Social Media Accounts */}
          <section
            aria-label="Connected social media accounts"
            className="rounded-xl bg-light-surface-container-lowest/82 dark:bg-dark-surface-container/80 backdrop-blur-xl border border-light-outline-variant/45 dark:border-dark-outline-variant/55 p-5 sm:p-6 shadow-[0_12px_32px_-12px_var(--theme-glow),inset_0_1px_0_rgba(255,255,255,0.9)] dark:shadow-[0_12px_32px_-12px_var(--theme-glow)] flex flex-col gap-4"
          >
            <header className="flex items-center justify-between gap-2">
              <h3 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                Platforms
              </h3>
              <button
                type="button"
                onClick={onNavigateAccounts}
                className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline shrink-0"
              >
                Manage
              </button>
            </header>

            {connectedCount === 0 && (
              <div className="rounded-lg bg-light-surface-container-low/65 dark:bg-dark-surface-container-low/70 border border-dashed border-light-outline-variant/70 dark:border-dark-outline-variant p-4 flex flex-col items-center text-center gap-1.5">
                <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  No social media accounts connected.
                </span>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                  Configure your YouTube, Instagram, and Facebook channel targets in Connected
                  Accounts.
                </p>
              </div>
            )}

            <div className="flex flex-col gap-2.5">
              {accounts.map((acc) => {
                const icon =
                  acc.platform === 'youtube'
                    ? 'smart_display'
                    : acc.platform === 'instagram'
                      ? 'photo_camera'
                      : 'public';
                const iconColor =
                  acc.platform === 'youtube'
                    ? 'text-light-tertiary dark:text-dark-tertiary'
                    : acc.platform === 'instagram'
                      ? 'text-light-primary dark:text-dark-primary'
                      : 'text-light-secondary dark:text-dark-secondary';

                return (
                  <button
                    key={acc.platform}
                    type="button"
                    onClick={onNavigateAccounts}
                    className="w-full text-left rounded-lg bg-light-surface-container-low/60 dark:bg-dark-surface-container-low/70 border border-light-outline-variant/40 dark:border-dark-outline-variant/50 px-3.5 py-2.5 flex items-center justify-between gap-3 hover:border-light-primary/50 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className={`material-symbols-outlined text-[18px] ${iconColor}`}>
                        {icon}
                      </span>
                      <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                        {acc.channelName}
                      </span>
                    </div>
                    <span
                      className={`font-label text-label-sm shrink-0 ${
                        acc.connected
                          ? 'text-success dark:text-pastel-mint'
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      {acc.connected ? acc.handle || 'Connected' : 'Disconnected'}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Upcoming Posts */}
          <section
            aria-label="Upcoming posts"
            className="rounded-xl bg-light-surface-container-lowest/82 dark:bg-dark-surface-container/80 backdrop-blur-xl border border-light-outline-variant/45 dark:border-dark-outline-variant/55 p-5 sm:p-6 shadow-[0_12px_32px_-12px_var(--theme-glow),inset_0_1px_0_rgba(255,255,255,0.9)] dark:shadow-[0_12px_32px_-12px_var(--theme-glow)] flex flex-col gap-4"
          >
            <header className="flex items-center justify-between gap-2">
              <h3 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                Upcoming Posts
              </h3>
              <button
                type="button"
                onClick={() => onNavigateScheduler()}
                className="font-label text-label-md text-light-primary dark:text-dark-primary hover:underline shrink-0"
              >
                Scheduler
              </button>
            </header>

            {upcomingPosts.length === 0 ? (
              <div className="rounded-lg bg-light-surface-container-low/65 dark:bg-dark-surface-container-low/70 border border-dashed border-light-outline-variant/70 dark:border-dark-outline-variant p-5 flex flex-col items-center text-center gap-2">
                <div className="w-10 h-10 rounded-full bg-pastel-cyan/80 text-light-secondary flex items-center justify-center">
                  <span className="material-symbols-outlined text-[20px]">calendar_month</span>
                </div>
                <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  No scheduled posts yet.
                </span>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                  Posts you schedule will appear here once a video is prepared and queued.
                </p>
              </div>
            ) : (
              <div className="flex flex-col divide-y divide-light-outline-variant/35 dark:divide-dark-outline-variant/40">
                {upcomingPosts.map((post) => (
                  <button
                    key={post.id}
                    type="button"
                    onClick={() => onNavigateScheduler()}
                    className="py-2.5 first:pt-0 last:pb-0 text-left flex flex-col gap-0.5 hover:opacity-85 transition-opacity"
                  >
                    <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                      {post.videoTitle}
                    </span>
                    <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      {post.scheduledDate} · {post.scheduledTime} ·{' '}
                      {post.platforms.map((p) => getPlatformLabel(p)).join(', ')}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
