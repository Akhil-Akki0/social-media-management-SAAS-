import React, { useState } from 'react';
import type { BackgroundPreferences, PixelTheme, PlatformId, UserProfile } from '../../types';
import { PIXEL_THEME_UI } from '../../utils/pixelThemeStyles';
import { getPlatformLabel } from '../../utils/storage';
import { AuthLayout } from './AuthLayout';

interface CreateProfilePageProps {
  profile: UserProfile;
  bgPrefs: BackgroundPreferences;
  onChangeBgTheme: (theme: PixelTheme) => void;
  onBackToLanding: () => void;
  onProfileCompleted: (updated: UserProfile) => void;
}

const FOCUS_OPTIONS = [
  'Tutorials & Education',
  'Product & Tech Reviews',
  'Creator Vlogs & Stories',
  'Agency & Client Channels',
];

const TONE_OPTIONS = [
  'Clear & Engaging',
  'Educational',
  'Behind-the-Scenes',
  'Punchy & Short',
];

export function CreateProfilePage({
  profile,
  bgPrefs,
  onChangeBgTheme,
  onBackToLanding,
  onProfileCompleted,
}: CreateProfilePageProps) {
  const [name, setName] = useState(profile.name || '');
  const [creatorFocus, setCreatorFocus] = useState(profile.creatorFocus || FOCUS_OPTIONS[0]);
  const [defaultTone, setDefaultTone] = useState(profile.defaultTone || 'Clear & Engaging');
  const [defaultPlatforms, setDefaultPlatforms] = useState<PlatformId[]>(
    profile.defaultPlatforms.length > 0
      ? profile.defaultPlatforms
      : ['youtube', 'instagram', 'facebook']
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const surface = PIXEL_THEME_UI[bgPrefs.pixelTheme];

  const togglePlatform = (p: PlatformId) => {
    setDefaultPlatforms((prev) =>
      prev.includes(p) ? prev.filter((item) => item !== p) : [...prev, p]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2) {
      setError('Please enter your display or studio name (at least 2 characters).');
      return;
    }

    setSaving(true);
    try {
      const response = await fetch('/api/auth/profile', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          name: name.trim(),
          creatorFocus,
          defaultTone,
          defaultPlatforms,
          profileCompleted: true,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to save profile.');
      }

      onProfileCompleted({
        ...profile,
        ...data.user,
        signedIn: true,
        profileCompleted: true,
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AuthLayout
      title="Set up your creator profile"
      subtitle="Personalize your workspace defaults before entering the Toclks dashboard."
      bgPrefs={bgPrefs}
      onChangeBgTheme={onChangeBgTheme}
      onBackToLanding={onBackToLanding}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <label className="flex flex-col gap-1.5">
          <span className={`font-label text-label-md ${surface.heading}`}>
            Creator or Studio Display Name
          </span>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Elena Vance Studio"
            className={`h-11 px-3.5 rounded-md border font-body text-body-md transition-colors ${surface.input}`}
          />
        </label>

        <label className="flex flex-col gap-1.5">
          <span className={`font-label text-label-md ${surface.heading}`}>Channel Focus</span>
          <select
            value={creatorFocus}
            onChange={(e) => setCreatorFocus(e.target.value)}
            className={`h-11 px-3 rounded-md border font-body text-body-md transition-colors ${surface.input}`}
          >
            {FOCUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt} className="bg-[#0b0e1a] text-white">
                {opt}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className={`font-label text-label-md ${surface.heading}`}>
            Default AI Studio Copy Tone
          </span>
          <select
            value={defaultTone}
            onChange={(e) => setDefaultTone(e.target.value)}
            className={`h-11 px-3 rounded-md border font-body text-body-md transition-colors ${surface.input}`}
          >
            {TONE_OPTIONS.map((t) => (
              <option key={t} value={t} className="bg-[#0b0e1a] text-white">
                {t}
              </option>
            ))}
          </select>
        </label>

        <div className="flex flex-col gap-1.5">
          <span className={`font-label text-label-md ${surface.heading}`}>
            Primary Publishing Channels
          </span>
          <div className="grid grid-cols-3 gap-2">
            {(['youtube', 'instagram', 'facebook'] as PlatformId[]).map((p) => {
              const active = defaultPlatforms.includes(p);
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => togglePlatform(p)}
                  className={`h-10 px-2 rounded-md border font-label text-label-sm transition-colors ${
                    active ? surface.chipActive : surface.chipIdle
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
            className={`rounded-md px-3.5 py-2.5 font-body text-body-sm ${surface.alertError}`}
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className={`h-11 px-5 rounded-md font-label text-label-lg transition-colors whitespace-nowrap disabled:opacity-60 ${surface.primaryBtn}`}
        >
          {saving ? 'Saving Profile...' : 'Continue to Dashboard'}
        </button>
      </form>
    </AuthLayout>
  );
}
