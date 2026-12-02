import type { BackgroundPreferences, PixelTheme } from '../types';
import { PIXEL_THEME_UI } from '../utils/pixelThemeStyles';

interface LandingPageProps {
  isSignedIn: boolean;
  bgPrefs: BackgroundPreferences;
  onChangeBgTheme: (theme: PixelTheme) => void;
  onToggleBgAnimated: () => void;
  onNavigateLogin: () => void;
  onNavigateRegister: () => void;
  onEnterWorkspace: () => void;
}

const THEMES: { id: PixelTheme; label: string; swatch: string }[] = [
  { id: 'nebula', label: 'Nebula', swatch: 'bg-[#7C3AED]' },
  { id: 'ocean', label: 'Ocean', swatch: 'bg-[#06B6D4]' },
  { id: 'sunset', label: 'Sunset', swatch: 'bg-[#EC4899]' },
  { id: 'matrix', label: 'Matrix', swatch: 'bg-[#22C55E]' },
];

export function LandingPage({
  isSignedIn,
  bgPrefs,
  onChangeBgTheme,
  onToggleBgAnimated,
  onNavigateLogin,
  onNavigateRegister,
  onEnterWorkspace,
}: LandingPageProps) {
  const surface = PIXEL_THEME_UI[bgPrefs.pixelTheme];

  return (
    <div className="relative z-10 min-h-screen overflow-x-hidden flex flex-col">
      {/* Top Navigation */}
      <header
        className={`sticky top-0 z-20 backdrop-blur-xl border-b px-4 sm:px-8 py-3.5 transition-colors duration-200 ${surface.header}`}
      >
        <div className="max-w-[1200px] mx-auto flex items-center justify-between gap-8">
          <a href="#top" className="flex items-center gap-3 shrink-0 whitespace-nowrap">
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
          </a>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-7">
            <a
              href="#benefits"
              className={`font-label text-label-lg transition-colors whitespace-nowrap shrink-0 ${surface.navLink}`}
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className={`font-label text-label-lg transition-colors whitespace-nowrap shrink-0 ${surface.navLink}`}
            >
              How It Works
            </a>
            <a
              href="#platforms"
              className={`font-label text-label-lg transition-colors whitespace-nowrap shrink-0 ${surface.navLink}`}
            >
              Platforms
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            {isSignedIn ? (
              <button
                type="button"
                onClick={onEnterWorkspace}
                className={`inline-flex items-center justify-center h-10 px-5 rounded-md transition-colors whitespace-nowrap shrink-0 ${surface.primaryBtn}`}
              >
                <span className="font-label text-label-lg">Open Workspace</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onNavigateLogin}
                  className={`inline-flex items-center justify-center h-10 px-4 rounded-md border transition-colors whitespace-nowrap shrink-0 ${surface.secondaryBtn}`}
                >
                  <span className="font-label text-label-lg">Login</span>
                </button>
                <button
                  type="button"
                  onClick={onNavigateRegister}
                  className={`inline-flex items-center justify-center h-10 px-5 rounded-md transition-colors whitespace-nowrap shrink-0 ${surface.primaryBtn}`}
                >
                  <span className="font-label text-label-lg">Sign Up</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="top" className="relative z-10 flex-1 px-4 sm:px-8 py-10 sm:py-16">
        <div className="max-w-[1200px] mx-auto flex flex-col gap-14 sm:gap-16">
          {/* Hero Section */}
          <section
            aria-label="Product introduction"
            className={`rounded-xl backdrop-blur-xl border p-6 sm:p-12 transition-colors duration-200 flex flex-col items-center text-center gap-5 sm:gap-6 ${surface.heroCard}`}
          >
            <div className={`inline-flex items-center gap-2 ${surface.eyebrow}`}>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                auto_awesome
              </span>
              <span className="font-label text-label-md">
                AI-Powered Social Media Video Publishing
              </span>
            </div>

            <h1
              className={`font-display text-display-lg-mobile sm:text-display-lg max-w-2xl text-balance ${surface.heading}`}
            >
              Upload your video once. Publish everywhere with clarity.
            </h1>

            <p className={`font-body text-body-md sm:text-body-lg max-w-2xl text-pretty ${surface.body}`}>
              Toclks brings video preparation, AI-assisted copywriting, multi-platform scheduling,
              and performance tracking into one calm, translucent workspace built for YouTube,
              Instagram, and Facebook.
            </p>

            <div className="w-full sm:w-auto flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 pt-2">
              {isSignedIn ? (
                <button
                  type="button"
                  onClick={onEnterWorkspace}
                  className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 h-11 sm:h-10 px-6 rounded-md transition-colors whitespace-nowrap shrink-0 ${surface.primaryBtn}`}
                >
                  <span className="font-label text-label-lg">Open Dashboard</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={onNavigateRegister}
                    className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 h-11 sm:h-10 px-5 rounded-md transition-colors whitespace-nowrap shrink-0 ${surface.primaryBtn}`}
                  >
                    <span className="font-label text-label-lg">Create Free Account</span>
                  </button>
                  <button
                    type="button"
                    onClick={onNavigateLogin}
                    className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 h-11 sm:h-10 px-5 rounded-md border transition-colors whitespace-nowrap shrink-0 ${surface.secondaryBtn}`}
                  >
                    <span className="font-label text-label-lg">Login to Workspace</span>
                  </button>
                </>
              )}
            </div>

            <p className={`font-body text-body-sm ${surface.muted}`}>
              Local browser video preview · AI Studio copy generation · Multi-channel calendar
            </p>
          </section>

          {/* Main Product Benefits */}
          <section id="benefits" aria-label="Main product benefits" className="flex flex-col gap-6">
            <div className="flex flex-col gap-1.5 text-center items-center">
              <h2 className={`font-headline text-headline-md sm:text-headline-lg ${surface.heading}`}>
                Built for focused video publishing
              </h2>
              <p className={`font-body text-body-md max-w-xl text-pretty ${surface.body}`}>
                Every tool you need to prepare, schedule, and review your video content without
                switching tabs.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 items-stretch">
              <article
                className={`h-full rounded-xl backdrop-blur-xl border p-6 transition-colors duration-200 flex flex-col gap-3 ${surface.benefitCard}`}
              >
                <div
                  className={`w-11 h-11 rounded-md flex items-center justify-center ${surface.iconTiles[0]}`}
                >
                  <span className="material-symbols-outlined text-[22px]">cloud_upload</span>
                </div>
                <h3 className={`font-title text-title-lg ${surface.heading}`}>
                  Single-Upload Workflow
                </h3>
                <p className={`font-body text-body-md text-pretty ${surface.body}`}>
                  Select your video once, inspect duration and file details locally, and configure
                  metadata in one place.
                </p>
              </article>

              <article
                className={`h-full rounded-xl backdrop-blur-xl border p-6 transition-colors duration-200 flex flex-col gap-3 ${surface.benefitCard}`}
              >
                <div
                  className={`w-11 h-11 rounded-md flex items-center justify-center ${surface.iconTiles[1]}`}
                >
                  <span className="material-symbols-outlined text-[22px]">auto_awesome</span>
                </div>
                <h3 className={`font-title text-title-lg ${surface.heading}`}>
                  AI Studio Drafting
                </h3>
                <p className={`font-body text-body-md text-pretty ${surface.body}`}>
                  Dedicated workspace for video analysis, title variations, descriptions, hashtags,
                  and platform-specific captions.
                </p>
              </article>

              <article
                className={`h-full rounded-xl backdrop-blur-xl border p-6 transition-colors duration-200 flex flex-col gap-3 ${surface.benefitCard}`}
              >
                <div
                  className={`w-11 h-11 rounded-md flex items-center justify-center ${surface.iconTiles[2]}`}
                >
                  <span className="material-symbols-outlined text-[22px]">calendar_month</span>
                </div>
                <h3 className={`font-title text-title-lg ${surface.heading}`}>
                  Visual Scheduler
                </h3>
                <p className={`font-body text-body-md text-pretty ${surface.body}`}>
                  Plan upcoming releases across monthly and weekly calendars with clear platform
                  targeting and rescheduling.
                </p>
              </article>

              <article
                className={`h-full rounded-xl backdrop-blur-xl border p-6 transition-colors duration-200 flex flex-col gap-3 ${surface.benefitCard}`}
              >
                <div
                  className={`w-11 h-11 rounded-md flex items-center justify-center ${surface.iconTiles[3]}`}
                >
                  <span className="material-symbols-outlined text-[22px]">monitoring</span>
                </div>
                <h3 className={`font-title text-title-lg ${surface.heading}`}>
                  Isolated Workspaces
                </h3>
                <p className={`font-body text-body-md text-pretty ${surface.body}`}>
                  Multi-user architecture designed so each creator&apos;s profile, connected
                  accounts, and analytics stay cleanly separated.
                </p>
              </article>
            </div>
          </section>

          {/* How It Works */}
          <section
            id="how-it-works"
            aria-label="How it works"
            className={`rounded-xl backdrop-blur-xl border p-6 sm:p-8 transition-colors duration-200 flex flex-col gap-6 ${surface.sectionCard}`}
          >
            <div className="flex flex-col gap-1">
              <h2 className={`font-headline text-headline-md ${surface.heading}`}>
                How Toclks works
              </h2>
              <p className={`font-body text-body-md ${surface.body}`}>
                A three-step flow from local video file to scheduled multi-platform release.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div
                className={`rounded-lg backdrop-blur-md border p-5 transition-colors duration-200 flex flex-col gap-2 ${surface.subCard}`}
              >
                <span className={`font-label text-label-md ${surface.stepLabels[0]}`}>
                  01. Select &amp; preview video
                </span>
                <p className={`font-body text-body-md text-pretty ${surface.body}`}>
                  Drag and drop or browse a video file from your computer to preview playback,
                  duration, and file size.
                </p>
              </div>

              <div
                className={`rounded-lg backdrop-blur-md border p-5 transition-colors duration-200 flex flex-col gap-2 ${surface.subCard}`}
              >
                <span className={`font-label text-label-md ${surface.stepLabels[1]}`}>
                  02. Prepare titles &amp; captions
                </span>
                <p className={`font-body text-body-md text-pretty ${surface.body}`}>
                  Write or refine titles, descriptions, and hashtags tailored for each destination
                  channel in AI Studio.
                </p>
              </div>

              <div
                className={`rounded-lg backdrop-blur-md border p-5 transition-colors duration-200 flex flex-col gap-2 ${surface.subCard}`}
              >
                <span className={`font-label text-label-md ${surface.stepLabels[2]}`}>
                  03. Schedule &amp; track
                </span>
                <p className={`font-body text-body-md text-pretty ${surface.body}`}>
                  Choose your publishing window on the calendar and review performance across your
                  connected channels.
                </p>
              </div>
            </div>
          </section>

          {/* Supported Platforms */}
          <section id="platforms" aria-label="Supported platforms" className="flex flex-col gap-6">
            <div className="flex flex-col gap-1 text-center items-center">
              <h2 className={`font-headline text-headline-md ${surface.heading}`}>
                Supported platforms
              </h2>
              <p className={`font-body text-body-md ${surface.body}`}>
                Designed for unified publishing across three core video channels.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div
                className={`rounded-xl backdrop-blur-xl border p-6 transition-colors duration-200 flex items-center gap-4 ${surface.benefitCard}`}
              >
                <div
                  className={`w-12 h-12 rounded-lg flex items-center justify-center shrink-0 ${surface.platformTiles[0]}`}
                >
                  <span className="material-symbols-outlined text-[24px]">smart_display</span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <h3 className={`font-title text-title-lg ${surface.heading}`}>YouTube</h3>
                  <p className={`font-body text-body-sm ${surface.muted}`}>
                    Long-form &amp; Shorts metadata
                  </p>
                </div>
              </div>

              <div
                className={`rounded-xl backdrop-blur-xl border p-6 transition-colors duration-200 flex items-center gap-4 ${surface.benefitCard}`}
              >
                <div
                  className={`w-12 h-12 rounded-lg flex items-center justify-center shrink-0 ${surface.platformTiles[1]}`}
                >
                  <span className="material-symbols-outlined text-[24px]">photo_camera</span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <h3 className={`font-title text-title-lg ${surface.heading}`}>Instagram</h3>
                  <p className={`font-body text-body-sm ${surface.muted}`}>
                    Reels captions &amp; hashtags
                  </p>
                </div>
              </div>

              <div
                className={`rounded-xl backdrop-blur-xl border p-6 transition-colors duration-200 flex items-center gap-4 ${surface.benefitCard}`}
              >
                <div
                  className={`w-12 h-12 rounded-lg flex items-center justify-center shrink-0 ${surface.platformTiles[2]}`}
                >
                  <span className="material-symbols-outlined text-[24px]">public</span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <h3 className={`font-title text-title-lg ${surface.heading}`}>Facebook</h3>
                  <p className={`font-body text-body-sm ${surface.muted}`}>
                    Page video &amp; Reels scheduling
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* Footer with Pixel Background Theme Switcher */}
      <footer
        className={`relative z-10 border-t backdrop-blur-xl px-4 sm:px-8 py-6 transition-colors duration-200 ${surface.footer}`}
      >
        <div className="max-w-[1200px] mx-auto flex flex-col lg:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className={`font-display text-title-lg ${surface.heading}`}>Toclks</span>
            <span aria-hidden="true" className={surface.muted}>
              ·
            </span>
            <span className={`font-body text-body-sm ${surface.body}`}>
              AI-Powered Social Media Publishing
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <div
              className={`flex items-center gap-1 p-1 rounded-lg border transition-colors duration-200 ${surface.switcherShell}`}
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
              <button
                type="button"
                onClick={onToggleBgAnimated}
                aria-label={bgPrefs.animated ? 'Pause pixel background' : 'Play pixel background'}
                className={`inline-flex items-center justify-center w-7 h-7 rounded-md transition-colors ${surface.switcherIdle}`}
              >
                <span className="material-symbols-outlined text-[16px]">
                  {bgPrefs.animated ? 'pause' : 'play_arrow'}
                </span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <a href="#benefits" className={`font-label text-label-md transition-colors ${surface.navLink}`}>
              Features
            </a>
            <a
              href="#how-it-works"
              className={`font-label text-label-md transition-colors ${surface.navLink}`}
            >
              How It Works
            </a>
            <button
              type="button"
              onClick={onNavigateLogin}
              className={`font-label text-label-md transition-colors ${surface.navLink}`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={onNavigateRegister}
              className={`font-label text-label-md hover:underline transition-colors ${surface.accentLink}`}
            >
              Sign Up
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
