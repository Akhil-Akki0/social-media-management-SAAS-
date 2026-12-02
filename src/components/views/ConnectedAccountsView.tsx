import { useState } from 'react';
import type { ConnectedAccount, PlatformId } from '../../types';

interface ConnectedAccountsViewProps {
  accounts: ConnectedAccount[];
  onUpdateAccount: (platform: PlatformId, patch: Partial<ConnectedAccount>) => void;
}

export function ConnectedAccountsView({ accounts, onUpdateAccount }: ConnectedAccountsViewProps) {
  const [draftHandles, setDraftHandles] = useState<Record<PlatformId, string>>(() => ({
    youtube: accounts.find((a) => a.platform === 'youtube')?.handle || '',
    instagram: accounts.find((a) => a.platform === 'instagram')?.handle || '',
    facebook: accounts.find((a) => a.platform === 'facebook')?.handle || '',
  }));

  const handleToggleConnect = (account: ConnectedAccount) => {
    if (account.connected) {
      onUpdateAccount(account.platform, { connected: false });
      return;
    }

    const handle = draftHandles[account.platform].trim() || `@toclks_${account.platform}`;
    setDraftHandles((prev) => ({ ...prev, [account.platform]: handle }));
    onUpdateAccount(account.platform, {
      connected: true,
      handle,
      connectedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-xl bg-light-surface-container-lowest/82 dark:bg-dark-surface-container/80 backdrop-blur-xl border border-light-outline-variant/45 dark:border-dark-outline-variant/55 p-5 sm:p-6 shadow-[0_12px_32px_-12px_var(--theme-glow)]">
        <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
          Destination Channels
        </h2>
        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
          Configure channel handles and default visibility for YouTube, Instagram, and Facebook in
          your workspace.
        </p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {accounts.map((acc) => {
          const icon =
            acc.platform === 'youtube'
              ? 'smart_display'
              : acc.platform === 'instagram'
                ? 'photo_camera'
                : 'public';
          const badgeStyle =
            acc.platform === 'youtube'
              ? 'bg-pastel-pink text-light-tertiary'
              : acc.platform === 'instagram'
                ? 'bg-pastel-purple text-light-primary'
                : 'bg-pastel-cyan text-light-secondary';

          return (
            <article
              key={acc.platform}
              className="rounded-xl bg-light-surface-container-lowest/82 dark:bg-dark-surface-container/80 backdrop-blur-xl border border-light-outline-variant/45 dark:border-dark-outline-variant/55 p-5 sm:p-6 shadow-[0_12px_32px_-12px_var(--theme-glow)] flex flex-col justify-between gap-5"
            >
              <div className="flex flex-col gap-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-11 h-11 rounded-lg ${badgeStyle} flex items-center justify-center shrink-0`}
                    >
                      <span className="material-symbols-outlined text-[22px]">{icon}</span>
                    </div>
                    <div>
                      <h3 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                        {acc.channelName}
                      </h3>
                      <span
                        className={`font-label text-label-sm ${
                          acc.connected
                            ? 'text-success dark:text-pastel-mint'
                            : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                        }`}
                      >
                        {acc.connected ? 'Connected' : 'Disconnected'}
                      </span>
                    </div>
                  </div>
                </div>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Channel Handle or Page Name
                  </span>
                  <input
                    type="text"
                    value={draftHandles[acc.platform]}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDraftHandles((prev) => ({ ...prev, [acc.platform]: val }));
                      if (acc.connected) {
                        onUpdateAccount(acc.platform, { handle: val });
                      }
                    }}
                    placeholder={`@your_${acc.platform}`}
                    className="h-10 px-3 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/60 dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Default Visibility
                  </span>
                  <select
                    value={acc.defaultVisibility}
                    onChange={(e) =>
                      onUpdateAccount(acc.platform, {
                        defaultVisibility: e.target.value as ConnectedAccount['defaultVisibility'],
                      })
                    }
                    className="h-10 px-3 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/60 dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md"
                  >
                    <option value="Public">Public</option>
                    <option value="Unlisted">Unlisted</option>
                    <option value="Followers">Followers Only</option>
                  </select>
                </label>
              </div>

              <button
                type="button"
                onClick={() => handleToggleConnect(acc)}
                className={`h-10 px-4 rounded-md font-label text-label-md transition-colors whitespace-nowrap ${
                  acc.connected
                    ? 'bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant/60 text-light-on-surface dark:text-dark-on-surface hover:text-light-error'
                    : 'bg-light-primary hover:bg-light-primary-container text-light-on-primary'
                }`}
              >
                {acc.connected ? 'Disconnect Channel' : `Connect ${acc.channelName}`}
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
