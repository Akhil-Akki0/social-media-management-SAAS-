import React, { useState } from 'react';
import type { BackgroundPreferences, PlatformId, ThemeMode, UserProfile } from '../../types';
import { getPlatformLabel } from '../../utils/storage';
import { BackgroundThemeControls } from '../background/BackgroundThemeControls';

interface SettingsViewProps {
  profile: UserProfile;
  theme: ThemeMode;
  bgPrefs: BackgroundPreferences;
  rememberMeEnabled: boolean;
  onUpdateProfile: (next: UserProfile) => Promise<void>;
  onToggleTheme: (theme: ThemeMode) => void;
  onChangeBgPrefs: (next: BackgroundPreferences) => void;
  onResetWorkspaceData: () => void;
  onSignOut: () => void;
}

export function SettingsView({
  profile,
  theme,
  bgPrefs,
  rememberMeEnabled,
  onUpdateProfile,
  onToggleTheme,
  onChangeBgPrefs,
  onResetWorkspaceData,
  onSignOut,
}: SettingsViewProps) {
  const [name, setName] = useState(profile.name);
  const [creatorFocus, setCreatorFocus] = useState(profile.creatorFocus || 'Tutorials & Education');
  const [defaultTone, setDefaultTone] = useState(profile.defaultTone);
  const [defaultPlatforms, setDefaultPlatforms] = useState<PlatformId[]>(profile.defaultPlatforms);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const toggleDefaultPlatform = (id: PlatformId) => {
    setDefaultPlatforms((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onUpdateProfile({
        ...profile,
        name: name.trim(),
        creatorFocus,
        defaultTone,
        defaultPlatforms,
      });
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2200);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl flex flex-col gap-6">
      {/* Background Appearance Controls */}
      <BackgroundThemeControls prefs={bgPrefs} onChange={onChangeBgPrefs} />

      <form
        onSubmit={handleSave}
        className="rounded-xl bg-light-surface-container-lowest/82 dark:bg-dark-surface-container/80 backdrop-blur-xl border border-light-outline-variant/45 dark:border-dark-outline-variant/55 p-5 sm:p-6 shadow-[0_12px_32px_-12px_var(--theme-glow)] flex flex-col gap-5"
      >
        <div>
          <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
            Workspace Profile
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Updates your Toclks dashboard greeting and default AI Studio settings
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Creator or Workspace Name
            </span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your Workspace"
              className="h-11 px-3.5 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/60 dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md"
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Account Email
            </span>
            <input
              type="email"
              value={profile.email}
              disabled
              className="h-11 px-3.5 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant/45 dark:border-dark-outline-variant/60 text-light-on-surface-variant dark:text-dark-on-surface-variant font-body text-body-md"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Channel Focus
            </span>
            <select
              value={creatorFocus}
              onChange={(e) => setCreatorFocus(e.target.value)}
              className="h-11 px-3 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/60 dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md"
            >
              <option value="Tutorials & Education">Tutorials &amp; Education</option>
              <option value="Product & Tech Reviews">Product &amp; Tech Reviews</option>
              <option value="Creator Vlogs & Stories">Creator Vlogs &amp; Stories</option>
              <option value="Agency & Client Channels">Agency &amp; Client Channels</option>
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Default AI Studio Tone
            </span>
            <select
              value={defaultTone}
              onChange={(e) => setDefaultTone(e.target.value)}
              className="h-11 px-3 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant/60 dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md"
            >
              <option value="Clear & Engaging">Clear &amp; Engaging</option>
              <option value="Educational">Educational</option>
              <option value="Behind-the-Scenes">Behind-the-Scenes</option>
              <option value="Punchy & Short">Punchy &amp; Short</option>
            </select>
          </label>
        </div>

        <div className="flex flex-col gap-2">
          <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
            Default Target Platforms
          </span>
          <div className="flex flex-wrap gap-2">
            {(['youtube', 'instagram', 'facebook'] as PlatformId[]).map((p) => {
              const active = defaultPlatforms.includes(p);
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => toggleDefaultPlatform(p)}
                  className={`h-9 px-4 rounded-md border font-label text-label-md transition-colors ${
                    active
                      ? 'bg-pastel-purple/75 dark:bg-dark-primary/20 border-light-primary/60 text-light-primary dark:text-dark-primary'
                      : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant/50 text-light-on-surface-variant'
                  }`}
                >
                  {getPlatformLabel(p)}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 pt-2">
          {savedNotice ? (
            <span className="font-body text-body-sm text-success dark:text-pastel-mint">
              Settings saved.
            </span>
          ) : (
            <span />
          )}
          <button
            type="submit"
            disabled={saving}
            className="h-10 px-5 rounded-md bg-light-primary hover:bg-light-primary-container text-light-on-primary font-label text-label-lg transition-colors whitespace-nowrap disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Preferences'}
          </button>
        </div>
      </form>

      {/* Surface Theme */}
      <section className="rounded-xl bg-light-surface-container-lowest/82 dark:bg-dark-surface-container/80 backdrop-blur-xl border border-light-outline-variant/45 dark:border-dark-outline-variant/55 p-5 sm:p-6 shadow-[0_12px_32px_-12px_var(--theme-glow)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
            Workspace Surface Theme
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Switch workspace cards between frosted light glass and deep dark slate
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant/40 dark:border-dark-outline-variant/50 self-start">
          <button
            type="button"
            onClick={() => onToggleTheme('light')}
            className={`h-9 px-4 rounded-md font-label text-label-md transition-colors ${
              theme === 'light'
                ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            Light
          </button>
          <button
            type="button"
            onClick={() => onToggleTheme('dark')}
            className={`h-9 px-4 rounded-md font-label text-label-md transition-colors ${
              theme === 'dark'
                ? 'bg-dark-surface-container-high text-dark-primary shadow-sm'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            Dark
          </button>
        </div>
      </section>

      {/* Session & Workspace Storage */}
      <section className="rounded-xl bg-light-surface-container-lowest/82 dark:bg-dark-surface-container/80 backdrop-blur-xl border border-light-outline-variant/45 dark:border-dark-outline-variant/55 p-5 sm:p-6 shadow-[0_12px_32px_-12px_var(--theme-glow)] flex flex-col gap-4">
        <div>
          <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
            Session &amp; Storage
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            {rememberMeEnabled
              ? 'Persistent HttpOnly session enabled (Remember Me active).'
              : 'Temporary browser session active (ends when browser session closes).'}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onSignOut}
            className="h-10 px-4 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant/60 dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-label text-label-md hover:bg-pastel-purple/40 transition-colors whitespace-nowrap"
          >
            Sign Out
          </button>

          {confirmReset ? (
            <div className="flex items-center gap-2">
              <span className="font-body text-body-sm text-light-error dark:text-dark-error">
                Clear all videos &amp; schedules?
              </span>
              <button
                type="button"
                onClick={() => {
                  onResetWorkspaceData();
                  setConfirmReset(false);
                }}
                className="h-9 px-3 rounded-md bg-light-error text-light-on-error font-label text-label-sm"
              >
                Confirm Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="h-9 px-3 rounded-md bg-light-surface-container-low text-light-on-surface font-label text-label-sm"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="h-10 px-4 rounded-md border border-light-error/50 text-light-error dark:text-dark-error font-label text-label-md hover:bg-light-error-container/40 transition-colors whitespace-nowrap"
            >
              Clear Workspace Data
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
