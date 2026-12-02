import React from 'react';
import { motion } from 'motion/react';
import type { BackgroundPreferences, PixelTheme } from '../../types';
import { PIXEL_THEME_UI } from '../../utils/pixelThemeStyles';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  bgPrefs: BackgroundPreferences;
  onChangeBgTheme: (theme: PixelTheme) => void;
  onBackToLanding: () => void;
  children: React.ReactNode;
}

const THEMES: { id: PixelTheme; label: string; swatch: string }[] = [
  { id: 'nebula', label: 'Nebula', swatch: 'bg-[#7C3AED]' },
  { id: 'ocean', label: 'Ocean', swatch: 'bg-[#06B6D4]' },
  { id: 'sunset', label: 'Sunset', swatch: 'bg-[#EC4899]' },
  { id: 'matrix', label: 'Matrix', swatch: 'bg-[#22C55E]' },
];

export function AuthLayout({
  title,
  subtitle,
  bgPrefs,
  onChangeBgTheme,
  onBackToLanding,
  children,
}: AuthLayoutProps) {
  const surface = PIXEL_THEME_UI[bgPrefs.pixelTheme];

  return (
    <div className="relative z-10 min-h-screen flex flex-col justify-between px-4 sm:px-8 py-6">
      {/* Compact Auth Header */}
      <header className="max-w-[1200px] w-full mx-auto flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackToLanding}
          className="inline-flex items-center gap-3 hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
        >
          <div
            className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors duration-200 ${surface.brandTile}`}
          >
            <span className="material-symbols-outlined material-symbols-filled text-[22px]">
              play_circle
            </span>
          </div>
          <span className={`font-display text-headline-sm tracking-tight ${surface.heading}`}>
            Toclks
          </span>
        </button>

        <button
          type="button"
          onClick={onBackToLanding}
          className={`inline-flex items-center gap-1.5 h-10 px-4 rounded-md border backdrop-blur-md font-label text-label-md transition-colors whitespace-nowrap shrink-0 ${surface.secondaryBtn}`}
        >
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          <span>Back to Home</span>
        </button>
      </header>

      {/* Centered Translucent Auth Floating Window */}
      <main className="flex-1 flex items-center justify-center py-8">
        <motion.section
          key={title}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className={`w-full max-w-md rounded-xl backdrop-blur-xl border p-6 sm:p-8 transition-colors duration-200 flex flex-col gap-5 ${surface.sectionCard}`}
        >
          <div className="flex flex-col gap-1">
            <h1 className={`font-display text-headline-md text-balance ${surface.heading}`}>
              {title}
            </h1>
            <p className={`font-body text-body-md text-pretty ${surface.body}`}>{subtitle}</p>
          </div>

          {children}
        </motion.section>
      </main>

      {/* Quiet Theme Strip in Footer */}
      <footer className="max-w-[1200px] w-full mx-auto flex flex-wrap items-center justify-between gap-4">
        <span className={`font-body text-body-sm ${surface.muted}`}>
          Toclks · Multi-platform video publishing workspace
        </span>
        <div
          className={`flex items-center gap-1.5 p-1 rounded-lg border backdrop-blur-md transition-colors duration-200 ${surface.switcherShell}`}
        >
          {THEMES.map((t) => {
            const active = bgPrefs.pixelTheme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onChangeBgTheme(t.id)}
                className={`inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md font-label text-label-sm transition-colors whitespace-nowrap ${
                  active ? surface.switcherActive : surface.switcherIdle
                }`}
              >
                <span className={`w-2.5 h-2.5 rounded-xs ${t.swatch}`} aria-hidden="true" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </footer>
    </div>
  );
}
