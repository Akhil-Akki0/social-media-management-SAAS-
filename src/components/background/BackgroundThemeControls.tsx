import type { BackgroundPreferences, PixelTheme } from '../../types';

interface BackgroundThemeControlsProps {
  prefs: BackgroundPreferences;
  onChange: (next: BackgroundPreferences) => void;
}

const THEME_OPTIONS: {
  id: PixelTheme;
  label: string;
  description: string;
  previewClass: string;
}[] = [
  {
    id: 'nebula',
    label: 'Nebula',
    description: 'Dark purple, violet & cyan',
    previewClass: 'bg-gradient-to-br from-[#1D113E] via-[#7C3AED] to-[#22D3EE]',
  },
  {
    id: 'ocean',
    label: 'Ocean',
    description: 'Dark navy, cyan & light blue',
    previewClass: 'bg-gradient-to-br from-[#061428] via-[#06B6D4] to-[#60A5FA]',
  },
  {
    id: 'sunset',
    label: 'Sunset',
    description: 'Dark red, pink & orange',
    previewClass: 'bg-gradient-to-br from-[#2B0917] via-[#EC4899] to-[#F97316]',
  },
  {
    id: 'matrix',
    label: 'Matrix',
    description: 'Dark green & bright green',
    previewClass: 'bg-gradient-to-br from-[#04140B] via-[#16A34A] to-[#4ADE80]',
  },
];

export function BackgroundThemeControls({ prefs, onChange }: BackgroundThemeControlsProps) {
  return (
    <section className="rounded-xl bg-light-surface-container-lowest/82 dark:bg-dark-surface-container/80 backdrop-blur-xl border border-light-outline-variant/45 dark:border-dark-outline-variant/55 p-5 sm:p-6 shadow-[0_12px_32px_-12px_var(--theme-glow)] flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
            Pixel Background Appearance
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Customize the animated pixel canvas theme, motion, and visual intensity
          </p>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={prefs.animated}
          onClick={() => onChange({ ...prefs, animated: !prefs.animated })}
          className={`inline-flex items-center gap-2 h-9 px-3.5 rounded-md border font-label text-label-md transition-colors whitespace-nowrap ${
            prefs.animated
              ? 'bg-pastel-purple/75 dark:bg-dark-primary/25 border-light-primary/60 text-light-primary dark:text-dark-primary'
              : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-outline-variant/50 text-light-on-surface-variant'
          }`}
        >
          <span className="material-symbols-outlined text-[18px]">
            {prefs.animated ? 'motion_photos_on' : 'motion_photos_off'}
          </span>
          <span>{prefs.animated ? 'Animation On' : 'Animation Paused'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {THEME_OPTIONS.map((opt) => {
          const active = prefs.pixelTheme === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onChange({ ...prefs, pixelTheme: opt.id })}
              className={`rounded-lg p-3.5 border text-left flex items-center gap-3.5 transition-colors ${
                active
                  ? 'bg-pastel-purple/55 dark:bg-dark-primary/20 border-light-primary dark:border-dark-primary'
                  : 'bg-light-surface-container-low/65 dark:bg-dark-surface-container-low border-light-outline-variant/45 dark:border-dark-outline-variant/50 hover:border-light-primary/50'
              }`}
            >
              <div className={`w-10 h-10 rounded-md shrink-0 ${opt.previewClass}`} />
              <div className="min-w-0">
                <div className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  {opt.label}
                </div>
                <div className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                  {opt.description}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <label className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
            Visual Intensity
          </span>
          <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {Math.round(prefs.intensity * 100)}%
          </span>
        </div>
        <input
          type="range"
          min={35}
          max={100}
          step={5}
          value={Math.round(prefs.intensity * 100)}
          onChange={(e) => onChange({ ...prefs, intensity: Number(e.target.value) / 100 })}
          className="w-full accent-light-primary cursor-pointer"
        />
      </label>
    </section>
  );
}
