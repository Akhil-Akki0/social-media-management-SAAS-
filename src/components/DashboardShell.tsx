import React, { useState } from 'react';
import type { AppView, UserProfile, WorkspaceNotification } from '../types';

interface DashboardShellProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  profile: UserProfile;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  notifications: WorkspaceNotification[];
  onMarkNotificationsRead: () => void;
  onGoToLanding: () => void;
  onSignOut: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: { id: AppView; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'space_dashboard' },
  { id: 'upload', label: 'Upload Video', icon: 'cloud_upload' },
  { id: 'ai-studio', label: 'AI Studio', icon: 'auto_awesome' },
  { id: 'library', label: 'Content Library', icon: 'video_library' },
  { id: 'scheduler', label: 'Scheduler', icon: 'calendar_month' },
  { id: 'analytics', label: 'Analytics', icon: 'monitoring' },
  { id: 'accounts', label: 'Connected Accounts', icon: 'hub' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
];

const VIEW_TITLES: Record<AppView, string> = {
  dashboard: 'Dashboard',
  upload: 'Upload Video',
  'ai-studio': 'AI Studio',
  library: 'Content Library',
  scheduler: 'Scheduler',
  analytics: 'Analytics',
  accounts: 'Connected Accounts',
  settings: 'Settings',
};

export function DashboardShell({
  activeView,
  onSelectView,
  profile,
  searchQuery,
  onSearchChange,
  notifications,
  onMarkNotificationsRead,
  onGoToLanding,
  onSignOut,
  children,
}: DashboardShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const displayName = profile.name.trim() || 'Your Workspace';
  const displaySubtext =
    profile.email.trim() || (profile.name.trim() ? 'Creator Studio' : 'Profile not set');

  const handleNavClick = (view: AppView) => {
    onSelectView(view);
    setMobileMenuOpen(false);
  };

  return (
    <div className="relative z-10 min-h-screen overflow-x-hidden pb-20 lg:pb-0">
      <div className="relative z-10 flex min-h-screen">
        {/* Desktop Left Sidebar */}
        <aside className="hidden lg:flex w-[260px] shrink-0 min-h-screen flex-col justify-between bg-light-surface-container-lowest/76 dark:bg-dark-surface-container-low/78 backdrop-blur-xl border-r border-light-outline-variant/45 dark:border-dark-outline-variant/55 px-4 py-6 shadow-[4px_0_24px_-12px_var(--theme-glow)] dark:shadow-[4px_0_28px_-12px_var(--theme-glow)]">
          <div className="flex flex-col gap-8">
            {/* Toclks Brand */}
            <button
              type="button"
              onClick={onGoToLanding}
              className="flex items-center gap-3 px-2 text-left hover:opacity-90 transition-opacity"
            >
              <div className="w-10 h-10 rounded-lg bg-light-primary text-light-on-primary flex items-center justify-center shadow-[0_8px_20px_-6px_var(--theme-glow-strong),inset_0_1px_0_rgba(255,255,255,0.3)] shrink-0">
                <span className="material-symbols-outlined material-symbols-filled text-[22px]">
                  play_circle
                </span>
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-display text-headline-sm text-light-on-surface dark:text-dark-on-surface tracking-tight">
                  Toclks
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  AI Video Studio
                </span>
              </div>
            </button>

            {/* Primary Navigation */}
            <nav aria-label="Main navigation" className="flex flex-col gap-1.5">
              {NAV_ITEMS.map((item) => {
                const isActive = activeView === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-md transition-colors text-left whitespace-nowrap ${
                      isActive
                        ? 'bg-pastel-purple/80 dark:bg-dark-primary/20 text-light-primary dark:text-dark-primary shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_4px_12px_-4px_var(--theme-glow)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_4px_12px_-4px_var(--theme-glow)]'
                        : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low/80 dark:hover:bg-dark-surface-container-high hover:text-light-on-surface dark:hover:text-dark-on-surface'
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined text-[20px] ${
                        isActive ? 'material-symbols-filled' : ''
                      }`}
                    >
                      {item.icon}
                    </span>
                    <span className="font-label text-label-lg truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Workspace Footer Link */}
          <div className="rounded-lg bg-light-surface-container-low/80 dark:bg-dark-surface-container/80 border border-light-outline-variant/40 dark:border-dark-outline-variant/50 p-3.5 flex flex-col gap-2">
            <div className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface">
              Creator Workspace
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              Signed in via server-verified session.
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onGoToLanding}
                className="font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline"
              >
                Landing page
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error"
              >
                Sign out
              </button>
            </div>
          </div>
        </aside>

        {/* Main Column */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Navigation Bar */}
          <header className="sticky top-0 z-20 bg-light-surface-container-lowest/76 dark:bg-dark-surface-container-low/80 backdrop-blur-xl border-b border-light-outline-variant/40 dark:border-dark-outline-variant/50 px-4 sm:px-7 py-3">
            <div className="max-w-[1360px] mx-auto flex items-center justify-between gap-3 sm:gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  aria-label="Open navigation menu"
                  className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/50 dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface shrink-0"
                >
                  <span className="material-symbols-outlined text-[22px]">menu</span>
                </button>
                <h1 className="font-headline text-headline-sm sm:text-headline-md text-light-on-surface dark:text-dark-on-surface truncate">
                  {VIEW_TITLES[activeView]}
                </h1>
              </div>

              <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
                {/* Search */}
                <div className="hidden md:block w-64 lg:w-72">
                  <label className="relative flex items-center">
                    <span className="sr-only">Search workspace</span>
                    <span
                      className="material-symbols-outlined text-[18px] text-light-outline absolute left-3.5 pointer-events-none"
                      aria-hidden="true"
                    >
                      search
                    </span>
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => {
                        onSearchChange(e.target.value);
                        if (e.target.value.trim() && activeView !== 'library') {
                          onSelectView('library');
                        }
                      }}
                      placeholder="Search videos or tags..."
                      className="w-full h-10 pl-10 pr-4 rounded-full bg-light-surface-container-lowest/85 dark:bg-dark-surface-container border border-light-outline-variant/50 dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline font-body text-body-md shadow-[inset_0_2px_4px_rgba(23,27,42,0.03)] focus:outline-none focus:border-light-primary focus:ring-2 focus:ring-pastel-purple"
                    />
                  </label>
                </div>

                {/* Quick Upload */}
                <button
                  type="button"
                  onClick={() => handleNavClick('upload')}
                  className="hidden sm:inline-flex items-center justify-center gap-2 h-10 px-4 sm:px-5 rounded-md bg-light-primary text-light-on-primary shadow-[0_10px_24px_-8px_var(--theme-glow-strong),inset_0_1px_0_rgba(255,255,255,0.25)] hover:bg-light-primary-container active:scale-[0.98] transition-all shrink-0 whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    cloud_upload
                  </span>
                  <span className="font-label text-label-lg">Upload Video</span>
                </button>

                {/* Notifications */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen((prev) => !prev);
                      setProfileMenuOpen(false);
                      if (!notifOpen && unreadCount > 0) {
                        onMarkNotificationsRead();
                      }
                    }}
                    aria-label="Notifications"
                    aria-expanded={notifOpen}
                    className="relative inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest/85 dark:bg-dark-surface-container border border-light-outline-variant/50 dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant shadow-[0_6px_16px_-6px_rgba(23,27,42,0.08)] dark:shadow-none hover:bg-pastel-purple/50 hover:text-light-primary transition-colors shrink-0"
                  >
                    <span className="material-symbols-outlined text-[20px]">notifications</span>
                    {unreadCount > 0 && (
                      <span
                        aria-label={`${unreadCount} unread notifications`}
                        className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-light-tertiary text-light-on-tertiary font-mono text-[10px] flex items-center justify-center"
                      >
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  {notifOpen && (
                    <div className="absolute right-0 mt-2 w-72 sm:w-80 rounded-xl bg-light-surface-container-lowest/88 dark:bg-dark-surface-container/86 backdrop-blur-xl border border-light-outline-variant/55 dark:border-dark-outline-variant/70 shadow-[0_20px_48px_-14px_var(--theme-glow-strong)] p-4 flex flex-col gap-3 z-40">
                      <div className="flex items-center justify-between">
                        <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                          Activity
                        </span>
                        <button
                          type="button"
                          onClick={() => setNotifOpen(false)}
                          className="font-label text-label-sm text-light-on-surface-variant hover:text-light-primary"
                        >
                          Close
                        </button>
                      </div>
                      {notifications.length === 0 ? (
                        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant py-2">
                          No workspace activity yet. Uploads, AI drafts, and scheduled posts will
                          appear here.
                        </p>
                      ) : (
                        <div className="flex flex-col divide-y divide-light-outline-variant/35 dark:divide-dark-outline-variant/45 max-h-64 overflow-y-auto">
                          {notifications.slice(0, 6).map((item) => (
                            <div key={item.id} className="py-2 first:pt-0 last:pb-0">
                              <div className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                                {item.title}
                              </div>
                              <div className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                                {item.detail}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* User Profile */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen((prev) => !prev);
                      setNotifOpen(false);
                    }}
                    aria-expanded={profileMenuOpen}
                    className="flex items-center gap-2.5 pl-1 shrink-0 text-left hover:opacity-85 transition-opacity"
                  >
                    <div className="w-9 h-9 rounded-full bg-pastel-purple/80 border border-light-outline-variant/60 flex items-center justify-center text-light-primary">
                      <span className="material-symbols-outlined text-[20px]">person</span>
                    </div>
                    <div className="hidden sm:flex flex-col">
                      <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface leading-tight max-w-[140px] truncate">
                        {displayName}
                      </span>
                      <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant leading-tight max-w-[140px] truncate">
                        {displaySubtext}
                      </span>
                    </div>
                  </button>

                  {profileMenuOpen && (
                    <div className="absolute right-0 mt-2 w-56 rounded-xl bg-light-surface-container-lowest/88 dark:bg-dark-surface-container/86 backdrop-blur-xl border border-light-outline-variant/55 dark:border-dark-outline-variant/70 shadow-[0_20px_48px_-14px_var(--theme-glow-strong)] p-2 flex flex-col gap-1 z-40">
                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          handleNavClick('settings');
                        }}
                        className="w-full text-left px-3 py-2 rounded-md font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high"
                      >
                        Workspace Settings
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          handleNavClick('accounts');
                        }}
                        className="w-full text-left px-3 py-2 rounded-md font-label text-label-md text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high"
                      >
                        Connected Accounts
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          onGoToLanding();
                        }}
                        className="w-full text-left px-3 py-2 rounded-md font-label text-label-md text-light-primary dark:text-dark-primary hover:bg-pastel-purple/40"
                      >
                        Landing Page
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          onSignOut();
                        }}
                        className="w-full text-left px-3 py-2 rounded-md font-label text-label-md text-light-error dark:text-dark-error hover:bg-light-error-container/40"
                      >
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </header>

          {/* Main Content Area */}
          <main className="flex-1 px-4 sm:px-7 py-5 sm:py-6">
            <div className="max-w-[1360px] mx-auto">{children}</div>
          </main>
        </div>
      </div>

      {/* Mobile Drawer Sheet */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-50 bg-light-on-surface/40 dark:bg-black/65 backdrop-blur-xs flex"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobileMenuOpen(false);
          }}
        >
          <div className="w-72 max-w-[85vw] h-full bg-light-surface-container-lowest/88 dark:bg-dark-surface-container-low/88 backdrop-blur-xl border-r border-light-outline-variant/50 dark:border-dark-outline-variant/60 p-5 flex flex-col justify-between overflow-y-auto shadow-[8px_0_32px_-10px_var(--theme-glow-strong)]">
            <div className="flex flex-col gap-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-lg bg-light-primary text-light-on-primary flex items-center justify-center">
                    <span className="material-symbols-outlined material-symbols-filled text-[20px]">
                      play_circle
                    </span>
                  </div>
                  <span className="font-display text-title-lg text-light-on-surface dark:text-dark-on-surface">
                    Toclks
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="w-9 h-9 rounded-md flex items-center justify-center text-light-on-surface-variant"
                >
                  <span className="material-symbols-outlined text-[20px]">close</span>
                </button>
              </div>

              <nav aria-label="Mobile workspace navigation" className="flex flex-col gap-1">
                {NAV_ITEMS.map((item) => {
                  const isActive = activeView === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleNavClick(item.id)}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-md text-left ${
                        isActive
                          ? 'bg-pastel-purple/80 dark:bg-dark-primary/20 text-light-primary dark:text-dark-primary'
                          : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[20px]">{item.icon}</span>
                      <span className="font-label text-label-lg">{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onGoToLanding();
                }}
                className="h-10 px-4 rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-high border border-light-outline-variant/50 font-label text-label-md text-light-primary dark:text-dark-primary"
              >
                Landing Page
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onSignOut();
                }}
                className="h-10 px-4 rounded-md border border-light-error/45 font-label text-label-md text-light-error dark:text-dark-error"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Android Touch-Friendly Bottom Navigation (< lg) */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-light-surface-container-lowest/82 dark:bg-dark-surface-container-low/84 backdrop-blur-xl border-t border-light-outline-variant/45 dark:border-dark-outline-variant/55 px-2 py-1.5 shadow-[0_-8px_24px_-12px_var(--theme-glow)]"
      >
        <div className="grid grid-cols-5 gap-1">
          {(
            [
              { id: 'dashboard', label: 'Home', icon: 'space_dashboard' },
              { id: 'upload', label: 'Upload', icon: 'cloud_upload' },
              { id: 'ai-studio', label: 'AI', icon: 'auto_awesome' },
              { id: 'library', label: 'Library', icon: 'video_library' },
            ] as { id: AppView; label: string; icon: string }[]
          ).map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-md py-1 transition-colors ${
                  isActive
                    ? 'bg-pastel-purple/75 dark:bg-dark-primary/20 text-light-primary dark:text-dark-primary'
                    : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                }`}
              >
                <span
                  className={`material-symbols-outlined text-[20px] ${
                    isActive ? 'material-symbols-filled' : ''
                  }`}
                >
                  {item.icon}
                </span>
                <span className="font-label text-label-sm">{item.label}</span>
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-md py-1 ${
              ['scheduler', 'analytics', 'accounts', 'settings'].includes(activeView)
                ? 'bg-pastel-purple/75 dark:bg-dark-primary/20 text-light-primary dark:text-dark-primary'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            <span className="material-symbols-outlined text-[20px]">menu</span>
            <span className="font-label text-label-sm">More</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
