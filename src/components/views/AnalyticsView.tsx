import type { ConnectedAccount, PlatformId, ScheduledPost, VideoItem } from '../../types';
import { formatDuration, formatFileSize, getPlatformLabel } from '../../utils/storage';

interface AnalyticsViewProps {
  videos: VideoItem[];
  scheduledPosts: ScheduledPost[];
  accounts: ConnectedAccount[];
  onUploadClick: () => void;
}

export function AnalyticsView({
  videos,
  scheduledPosts,
  accounts,
  onUploadClick,
}: AnalyticsViewProps) {
  const totalVideos = videos.length;
  const copyReadyCount = videos.filter(
    (v) => v.copy.youtubeTitle || v.copy.instagramCaption || v.copy.facebookCopy
  ).length;
  const scheduledCount = scheduledPosts.filter((p) => p.status === 'scheduled').length;
  const publishedCount = videos.filter((v) => v.status === 'published').length;

  const platformBreakdown: { id: PlatformId; count: number; color: string }[] = (
    ['youtube', 'instagram', 'facebook'] as PlatformId[]
  ).map((id) => ({
    id,
    count: videos.filter((v) => v.platforms.includes(id)).length,
    color:
      id === 'youtube'
        ? 'bg-light-tertiary'
        : id === 'instagram'
          ? 'bg-light-primary'
          : 'bg-light-secondary',
  }));

  return (
    <div className="flex flex-col gap-6">
      {/* Top KPI Row */}
      <section className="grid grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
        <article className="rounded-xl bg-light-surface-container-lowest/82 dark:bg-dark-surface-container/80 backdrop-blur-xl border border-light-outline-variant/45 dark:border-dark-outline-variant/55 p-5 shadow-[0_12px_32px_-12px_var(--theme-glow)] flex flex-col gap-2">
          <span className="font-title text-title-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Videos Prepared
          </span>
          <span className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {totalVideos}
          </span>
        </article>
        <article className="rounded-xl bg-light-surface-container-lowest/82 dark:bg-dark-surface-container/80 backdrop-blur-xl border border-light-outline-variant/45 dark:border-dark-outline-variant/55 p-5 shadow-[0_12px_32px_-12px_var(--theme-glow)] flex flex-col gap-2">
          <span className="font-title text-title-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            AI Copy Ready
          </span>
          <span className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {copyReadyCount} / {totalVideos}
          </span>
        </article>
        <article className="rounded-xl bg-light-surface-container-lowest/82 dark:bg-dark-surface-container/80 backdrop-blur-xl border border-light-outline-variant/45 dark:border-dark-outline-variant/55 p-5 shadow-[0_12px_32px_-12px_var(--theme-glow)] flex flex-col gap-2">
          <span className="font-title text-title-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Queued Posts
          </span>
          <span className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {scheduledCount}
          </span>
        </article>
        <article className="rounded-xl bg-light-surface-container-lowest/82 dark:bg-dark-surface-container/80 backdrop-blur-xl border border-light-outline-variant/45 dark:border-dark-outline-variant/55 p-5 shadow-[0_12px_32px_-12px_var(--theme-glow)] flex flex-col gap-2">
          <span className="font-title text-title-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Published Releases
          </span>
          <span className="font-headline text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
            {publishedCount}
          </span>
        </article>
      </section>

      {totalVideos === 0 ? (
        <section className="rounded-xl bg-light-surface-container-lowest/82 dark:bg-dark-surface-container/80 backdrop-blur-xl border border-light-outline-variant/45 dark:border-dark-outline-variant/55 p-8 sm:p-12 shadow-[0_12px_32px_-12px_var(--theme-glow)] flex flex-col items-center text-center gap-3">
          <div className="w-12 h-12 rounded-full bg-pastel-mint text-success flex items-center justify-center">
            <span className="material-symbols-outlined text-[24px]">monitoring</span>
          </div>
          <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
            No workspace publishing metrics yet
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md">
            Metrics update automatically as you upload videos, prepare AI Studio copy, and schedule
            or publish releases.
          </p>
          <button
            type="button"
            onClick={onUploadClick}
            className="mt-1 h-10 px-5 rounded-md bg-light-primary hover:bg-light-primary-container text-light-on-primary font-label text-label-lg transition-colors"
          >
            Upload First Video
          </button>
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Platform Distribution */}
          <section className="lg:col-span-1 rounded-xl bg-light-surface-container-lowest/82 dark:bg-dark-surface-container/80 backdrop-blur-xl border border-light-outline-variant/45 dark:border-dark-outline-variant/55 p-6 shadow-[0_12px_32px_-12px_var(--theme-glow)] flex flex-col gap-4">
            <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
              Channel Targeting
            </h2>
            <div className="flex flex-col gap-4">
              {platformBreakdown.map((item) => {
                const pct = totalVideos > 0 ? Math.round((item.count / totalVideos) * 100) : 0;
                const acc = accounts.find((a) => a.platform === item.id);
                return (
                  <div key={item.id} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-body-sm">
                      <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                        {getPlatformLabel(item.id)}
                        {acc?.connected && acc.handle ? ` (${acc.handle})` : ''}
                      </span>
                      <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                        {item.count} videos ({pct}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-light-surface-container dark:bg-dark-surface-container-high overflow-hidden">
                      <div
                        className={`h-full rounded-full ${item.color}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Video Readiness Table */}
          <section className="lg:col-span-2 rounded-xl bg-light-surface-container-lowest/82 dark:bg-dark-surface-container/80 backdrop-blur-xl border border-light-outline-variant/45 dark:border-dark-outline-variant/55 p-6 shadow-[0_12px_32px_-12px_var(--theme-glow)] flex flex-col gap-4 overflow-x-auto">
            <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
              Video Readiness Ledger
            </h2>
            <table className="w-full text-left border-collapse min-w-[520px]">
              <thead>
                <tr className="border-b border-light-outline-variant/45 dark:border-dark-outline-variant/55 font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  <th className="py-2.5 pr-4">Title</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3 text-right">Duration</th>
                  <th className="py-2.5 px-3 text-right">Size</th>
                  <th className="py-2.5 pl-3 text-right">Copy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant/30 dark:divide-dark-outline-variant/40 font-body text-body-sm">
                {videos.map((v) => {
                  const hasCopy = Boolean(
                    v.copy.youtubeTitle || v.copy.instagramCaption || v.copy.facebookCopy
                  );
                  return (
                    <tr key={v.id}>
                      <td className="py-3 pr-4 font-title text-title-md text-light-on-surface dark:text-dark-on-surface max-w-[220px] truncate">
                        {v.title}
                      </td>
                      <td className="py-3 px-3 capitalize text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {v.status}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {formatDuration(v.durationSeconds)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {formatFileSize(v.fileSizeBytes)}
                      </td>
                      <td className="py-3 pl-3 text-right font-label text-label-sm">
                        <span
                          className={
                            hasCopy
                              ? 'text-success dark:text-pastel-mint'
                              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                          }
                        >
                          {hasCopy ? 'Ready' : 'Pending'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        </div>
      )}
    </div>
  );
}
