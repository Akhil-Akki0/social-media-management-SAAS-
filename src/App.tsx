import { useEffect, useState } from 'react';
import { DashboardShell } from './components/DashboardShell';
import { LandingPage } from './components/LandingPage';
import { VideoPreviewModal } from './components/VideoPreviewModal';
import { CreateProfilePage } from './components/auth/CreateProfilePage';
import { ForgotPasswordPage } from './components/auth/ForgotPasswordPage';
import { LoginPage } from './components/auth/LoginPage';
import { RegisterPage } from './components/auth/RegisterPage';
import { PixelBackground } from './components/background/PixelBackground';
import { AiStudioView } from './components/views/AiStudioView';
import { AnalyticsView } from './components/views/AnalyticsView';
import { ConnectedAccountsView } from './components/views/ConnectedAccountsView';
import { ContentLibraryView } from './components/views/ContentLibraryView';
import { DashboardHomeView } from './components/views/DashboardHomeView';
import { SchedulerView } from './components/views/SchedulerView';
import { SettingsView } from './components/views/SettingsView';
import { UploadVideoView } from './components/views/UploadVideoView';
import { PIXEL_THEME_UI } from './utils/pixelThemeStyles';
import type {
  AppRoute,
  AppView,
  AuthSessionState,
  BackgroundPreferences,
  ConnectedAccount,
  PixelTheme,
  PlatformCopy,
  PlatformId,
  ScheduledPost,
  ThemeMode,
  UserProfile,
  VideoItem,
  WorkspaceNotification,
} from './types';
import {
  DEFAULT_ACCOUNTS,
  DEFAULT_PROFILE,
  clearWorkspaceData,
  deleteVideoBlob,
  loadAccounts,
  loadBackgroundPreferences,
  loadNotifications,
  loadRememberMePreference,
  loadScheduledPosts,
  loadTheme,
  loadVideos,
  saveAccounts,
  saveBackgroundPreferences,
  saveNotifications,
  saveRememberMePreference,
  saveScheduledPosts,
  saveTheme,
  saveUserProfileMeta,
  saveVideoBlob,
  saveVideos,
} from './utils/storage';

export default function App() {
  const [rememberPref, setRememberPref] = useState(() => loadRememberMePreference());
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [sessionState, setSessionState] = useState<AuthSessionState>({
    checked: false,
    authenticated: false,
    rememberMe: rememberPref.rememberMe,
  });

  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [bgPrefs, setBgPrefs] = useState<BackgroundPreferences>(() => loadBackgroundPreferences());
  const [route, setRoute] = useState<AppRoute>('landing');
  const [activeView, setActiveView] = useState<AppView>('dashboard');

  const [videos, setVideos] = useState<VideoItem[]>(() => loadVideos());
  const [scheduledPosts, setScheduledPosts] = useState<ScheduledPost[]>(() => loadScheduledPosts());
  const [accounts, setAccounts] = useState<ConnectedAccount[]>(() => loadAccounts());
  const [notifications, setNotifications] = useState<WorkspaceNotification[]>(() =>
    loadNotifications()
  );

  const [sessionUrls, setSessionUrls] = useState<Record<string, string>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);
  const [previewVideo, setPreviewVideo] = useState<VideoItem | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.pixelTheme = bgPrefs.pixelTheme;
  }, [bgPrefs.pixelTheme]);

  // Startup session verification against server-side HttpOnly cookie
  useEffect(() => {
    let active = true;
    fetch('/api/auth/session', {
      method: 'GET',
      credentials: 'include',
    })
      .then((res) => (res.ok ? res.json() : { authenticated: false }))
      .then((data) => {
        if (!active) return;
        if (data?.authenticated && data?.user) {
          const restored: UserProfile = {
            ...DEFAULT_PROFILE,
            ...data.user,
            signedIn: true,
          };
          setProfile(restored);
          saveUserProfileMeta({
            name: restored.name,
            email: restored.email,
            creatorFocus: restored.creatorFocus,
            profileCompleted: restored.profileCompleted,
            defaultTone: restored.defaultTone,
            defaultPlatforms: restored.defaultPlatforms,
          });
          setSessionState({
            checked: true,
            authenticated: true,
            rememberMe: Boolean(data.rememberMe),
            expiresAt: data.expiresAt,
          });
          setRoute(restored.profileCompleted ? 'workspace' : 'create-profile');
        } else {
          setSessionState({
            checked: true,
            authenticated: false,
            rememberMe: rememberPref.rememberMe,
          });
          // If user previously enabled Remember Me and session expired/ended, take them directly to Login with prepopulated email
          setRoute(rememberPref.rememberMe && rememberPref.rememberedEmail ? 'login' : 'landing');
        }
      })
      .catch(() => {
        if (!active) return;
        setSessionState({
          checked: true,
          authenticated: false,
          rememberMe: rememberPref.rememberMe,
        });
        setRoute('landing');
      });

    return () => {
      active = false;
    };
  }, []);

  const handleChangeBgPrefs = (next: BackgroundPreferences) => {
    setBgPrefs(next);
    saveBackgroundPreferences(next);
  };

  const handleChangeBgTheme = (pixelTheme: PixelTheme) => {
    handleChangeBgPrefs({ ...bgPrefs, pixelTheme });
  };

  const pushNotification = (title: string, detail: string) => {
    const entry: WorkspaceNotification = {
      id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      title,
      detail,
      createdAt: new Date().toISOString(),
      read: false,
    };
    setNotifications((prev) => {
      const next = [entry, ...prev].slice(0, 20);
      saveNotifications(next);
      return next;
    });
  };

  const handleAuthSuccess = (
    payload: { user: UserProfile; rememberMe: boolean; expiresAt?: string },
    isNewRegistration: boolean
  ) => {
    const { user, rememberMe, expiresAt } = payload;
    saveRememberMePreference(rememberMe, user.email);
    setRememberPref({
      rememberMe,
      rememberedEmail: rememberMe ? user.email.trim().toLowerCase() : '',
    });

    const nextProfile: UserProfile = {
      ...DEFAULT_PROFILE,
      ...user,
      signedIn: true,
    };
    setProfile(nextProfile);
    saveUserProfileMeta({
      name: nextProfile.name,
      email: nextProfile.email,
      creatorFocus: nextProfile.creatorFocus,
      profileCompleted: nextProfile.profileCompleted,
      defaultTone: nextProfile.defaultTone,
      defaultPlatforms: nextProfile.defaultPlatforms,
    });
    setSessionState({
      checked: true,
      authenticated: true,
      rememberMe,
      expiresAt,
    });

    if (isNewRegistration || !nextProfile.profileCompleted) {
      setRoute('create-profile');
    } else {
      setRoute('workspace');
      setActiveView('dashboard');
    }
  };

  const handleProfileCompleted = (updated: UserProfile) => {
    setProfile(updated);
    saveUserProfileMeta({
      name: updated.name,
      email: updated.email,
      creatorFocus: updated.creatorFocus,
      profileCompleted: true,
      defaultTone: updated.defaultTone,
      defaultPlatforms: updated.defaultPlatforms,
    });
    setRoute('workspace');
    setActiveView('dashboard');
  };

  const handleUpdateProfile = async (next: UserProfile) => {
    const response = await fetch('/api/auth/profile', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      },
      body: JSON.stringify({
        name: next.name,
        creatorFocus: next.creatorFocus,
        defaultTone: next.defaultTone,
        defaultPlatforms: next.defaultPlatforms,
        profileCompleted: true,
      }),
    });
    if (response.ok) {
      const data = await response.json();
      const merged: UserProfile = { ...next, ...data.user, signedIn: true };
      setProfile(merged);
      saveUserProfileMeta({
        name: merged.name,
        email: merged.email,
        creatorFocus: merged.creatorFocus,
        profileCompleted: merged.profileCompleted,
        defaultTone: merged.defaultTone,
        defaultPlatforms: merged.defaultPlatforms,
      });
    } else {
      setProfile(next);
    }
  };

  const handleSignOut = async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'X-Requested-With': 'XMLHttpRequest',
        },
      });
    } catch {
      // Proceed to clear local client session state
    }

    setProfile(DEFAULT_PROFILE);
    setSessionState((prev) => ({
      ...prev,
      authenticated: false,
      expiresAt: undefined,
    }));
    setRoute('login');
  };

  const handleSaveVideo = async (
    video: VideoItem,
    file: File,
    sessionUrl: string,
    goToAiStudio: boolean
  ) => {
    try {
      await saveVideoBlob(video.id, file);
    } catch {
      // Keep sessionUrl in memory if IndexedDB is unavailable
    }

    setSessionUrls((prev) => ({ ...prev, [video.id]: sessionUrl }));
    setVideos((prev) => {
      const next = [video, ...prev];
      saveVideos(next);
      return next;
    });

    pushNotification('Video Added', `"${video.title}" is ready in your Content Library.`);
    setSelectedVideoId(video.id);
    setActiveView(goToAiStudio ? 'ai-studio' : 'library');
  };

  const handleSaveCopyToVideo = (videoId: string, copy: PlatformCopy) => {
    setVideos((prev) => {
      const next = prev.map((v) =>
        v.id === videoId
          ? {
              ...v,
              copy,
              status: v.status === 'draft' ? ('ready' as const) : v.status,
            }
          : v
      );
      saveVideos(next);
      return next;
    });
    const vid = videos.find((v) => v.id === videoId);
    if (vid) {
      pushNotification('AI Copy Saved', `Updated platform copy for "${vid.title}".`);
    }
  };

  const handleDeleteVideo = (videoId: string) => {
    setVideos((prev) => {
      const next = prev.filter((v) => v.id !== videoId);
      saveVideos(next);
      return next;
    });
    setScheduledPosts((prev) => {
      const next = prev.filter((p) => p.videoId !== videoId);
      saveScheduledPosts(next);
      return next;
    });
    if (sessionUrls[videoId]) {
      URL.revokeObjectURL(sessionUrls[videoId]);
      setSessionUrls((prev) => {
        const copy = { ...prev };
        delete copy[videoId];
        return copy;
      });
    }
    deleteVideoBlob(videoId).catch(() => {});
  };

  const handleSchedulePost = (post: Omit<ScheduledPost, 'id' | 'status'>) => {
    const newPost: ScheduledPost = {
      ...post,
      id: `post_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      status: 'scheduled',
    };
    setScheduledPosts((prev) => {
      const next = [...prev, newPost];
      saveScheduledPosts(next);
      return next;
    });
    setVideos((prev) => {
      const next = prev.map((v) =>
        v.id === post.videoId && v.status !== 'published'
          ? { ...v, status: 'scheduled' as const }
          : v
      );
      saveVideos(next);
      return next;
    });
    pushNotification(
      'Post Scheduled',
      `"${post.videoTitle}" queued for ${post.scheduledDate} at ${post.scheduledTime}.`
    );
  };

  const handlePublishPost = (postId: string) => {
    const target = scheduledPosts.find((p) => p.id === postId);
    setScheduledPosts((prev) => {
      const next = prev.map((p) =>
        p.id === postId
          ? { ...p, status: 'published' as const, publishedAt: new Date().toISOString() }
          : p
      );
      saveScheduledPosts(next);
      return next;
    });
    if (target) {
      setVideos((prev) => {
        const next = prev.map((v) =>
          v.id === target.videoId ? { ...v, status: 'published' as const } : v
        );
        saveVideos(next);
        return next;
      });
      pushNotification('Post Published', `"${target.videoTitle}" marked as published.`);
    }
  };

  const handleDeletePost = (postId: string) => {
    setScheduledPosts((prev) => {
      const next = prev.filter((p) => p.id !== postId);
      saveScheduledPosts(next);
      return next;
    });
  };

  const handleUpdateAccount = (platform: PlatformId, patch: Partial<ConnectedAccount>) => {
    setAccounts((prev) => {
      const next = prev.map((acc) => (acc.platform === platform ? { ...acc, ...patch } : acc));
      saveAccounts(next);
      return next;
    });
  };

  const handleMarkNotificationsRead = () => {
    setNotifications((prev) => {
      const next = prev.map((n) => ({ ...n, read: true }));
      saveNotifications(next);
      return next;
    });
  };

  const handleResetWorkspaceData = () => {
    clearWorkspaceData();
    Object.values(sessionUrls).forEach((u) => URL.revokeObjectURL(u));
    setSessionUrls({});
    setVideos([]);
    setScheduledPosts([]);
    setAccounts(DEFAULT_ACCOUNTS);
    setNotifications([]);
    setSelectedVideoId(null);
  };

  return (
    <div className="relative min-h-screen">
      {/* Persistent Animated Pixel Background across Landing, Auth & Subtle Dashboard */}
      <PixelBackground
        theme={bgPrefs.pixelTheme}
        animated={bgPrefs.animated}
        intensity={bgPrefs.intensity}
        mode={route === 'workspace' ? 'subtle' : 'prominent'}
      />

      {!sessionState.checked ? (
        <div className="relative z-10 min-h-screen flex items-center justify-center p-6">
          <div
            className={`rounded-xl backdrop-blur-xl border px-7 py-6 flex items-center gap-3.5 transition-colors duration-200 ${PIXEL_THEME_UI[bgPrefs.pixelTheme].sectionCard}`}
          >
            <div
              className={`w-9 h-9 rounded-lg flex items-center justify-center ${PIXEL_THEME_UI[bgPrefs.pixelTheme].brandTile}`}
            >
              <span className="material-symbols-outlined material-symbols-filled text-[20px]">
                play_circle
              </span>
            </div>
            <div className="flex flex-col">
              <span
                className={`font-display text-title-lg ${PIXEL_THEME_UI[bgPrefs.pixelTheme].heading}`}
              >
                Toclks
              </span>
              <span
                className={`font-body text-body-sm ${PIXEL_THEME_UI[bgPrefs.pixelTheme].body}`}
              >
                Restoring workspace session...
              </span>
            </div>
          </div>
        </div>
      ) : route === 'landing' ? (
        <LandingPage
          isSignedIn={sessionState.authenticated}
          bgPrefs={bgPrefs}
          onChangeBgTheme={handleChangeBgTheme}
          onToggleBgAnimated={() =>
            handleChangeBgPrefs({ ...bgPrefs, animated: !bgPrefs.animated })
          }
          onNavigateLogin={() => setRoute('login')}
          onNavigateRegister={() => setRoute('register')}
          onEnterWorkspace={() => {
            setRoute(profile.profileCompleted ? 'workspace' : 'create-profile');
            setActiveView('dashboard');
          }}
        />
      ) : route === 'login' ? (
        <LoginPage
          initialEmail={rememberPref.rememberedEmail}
          initialRememberMe={rememberPref.rememberMe}
          bgPrefs={bgPrefs}
          onChangeBgTheme={handleChangeBgTheme}
          onBackToLanding={() => setRoute('landing')}
          onNavigateRegister={() => setRoute('register')}
          onNavigateForgotPassword={() => setRoute('forgot-password')}
          onLoginSuccess={(payload) => handleAuthSuccess(payload, false)}
        />
      ) : route === 'register' ? (
        <RegisterPage
          bgPrefs={bgPrefs}
          onChangeBgTheme={handleChangeBgTheme}
          onBackToLanding={() => setRoute('landing')}
          onNavigateLogin={() => setRoute('login')}
          onRegisterSuccess={(payload) => handleAuthSuccess(payload, true)}
        />
      ) : route === 'forgot-password' ? (
        <ForgotPasswordPage
          initialEmail={rememberPref.rememberedEmail}
          bgPrefs={bgPrefs}
          onChangeBgTheme={handleChangeBgTheme}
          onBackToLanding={() => setRoute('landing')}
          onNavigateLogin={() => setRoute('login')}
          onNavigateRegister={() => setRoute('register')}
        />
      ) : route === 'create-profile' ? (
        <CreateProfilePage
          profile={profile}
          bgPrefs={bgPrefs}
          onChangeBgTheme={handleChangeBgTheme}
          onBackToLanding={() => setRoute('landing')}
          onProfileCompleted={handleProfileCompleted}
        />
      ) : (
        <>
          <DashboardShell
            activeView={activeView}
            onSelectView={setActiveView}
            profile={profile}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            notifications={notifications}
            onMarkNotificationsRead={handleMarkNotificationsRead}
            onGoToLanding={() => setRoute('landing')}
            onSignOut={handleSignOut}
          >
            {activeView === 'dashboard' && (
              <DashboardHomeView
                profileName={profile.name}
                videos={videos}
                scheduledPosts={scheduledPosts}
                accounts={accounts}
                onNavigateUpload={() => setActiveView('upload')}
                onNavigateAiStudio={(videoId) => {
                  if (videoId) setSelectedVideoId(videoId);
                  setActiveView('ai-studio');
                }}
                onNavigateLibrary={() => setActiveView('library')}
                onNavigateScheduler={(videoId) => {
                  if (videoId) setSelectedVideoId(videoId);
                  setActiveView('scheduler');
                }}
                onNavigateAccounts={() => setActiveView('accounts')}
                onPreviewVideo={(v) => setPreviewVideo(v)}
              />
            )}

            {activeView === 'upload' && (
              <UploadVideoView
                defaultPlatforms={profile.defaultPlatforms}
                onSaveVideo={handleSaveVideo}
              />
            )}

            {activeView === 'ai-studio' && (
              <AiStudioView
                videos={videos}
                selectedVideoId={selectedVideoId}
                defaultTone={profile.defaultTone}
                onSelectVideo={setSelectedVideoId}
                onSaveCopyToVideo={handleSaveCopyToVideo}
                onSendToScheduler={(videoId) => {
                  setSelectedVideoId(videoId);
                  setActiveView('scheduler');
                }}
                onUploadClick={() => setActiveView('upload')}
              />
            )}

            {activeView === 'library' && (
              <ContentLibraryView
                videos={videos}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                onUploadClick={() => setActiveView('upload')}
                onPreviewVideo={(v) => setPreviewVideo(v)}
                onOpenAiStudio={(videoId) => {
                  setSelectedVideoId(videoId);
                  setActiveView('ai-studio');
                }}
                onOpenScheduler={(videoId) => {
                  setSelectedVideoId(videoId);
                  setActiveView('scheduler');
                }}
                onDeleteVideo={handleDeleteVideo}
              />
            )}

            {activeView === 'scheduler' && (
              <SchedulerView
                videos={videos}
                scheduledPosts={scheduledPosts}
                preselectedVideoId={selectedVideoId}
                onSchedulePost={handleSchedulePost}
                onPublishPost={handlePublishPost}
                onDeletePost={handleDeletePost}
                onUploadClick={() => setActiveView('upload')}
              />
            )}

            {activeView === 'analytics' && (
              <AnalyticsView
                videos={videos}
                scheduledPosts={scheduledPosts}
                accounts={accounts}
                onUploadClick={() => setActiveView('upload')}
              />
            )}

            {activeView === 'accounts' && (
              <ConnectedAccountsView
                accounts={accounts}
                onUpdateAccount={handleUpdateAccount}
              />
            )}

            {activeView === 'settings' && (
              <SettingsView
                profile={profile}
                theme={theme}
                bgPrefs={bgPrefs}
                rememberMeEnabled={sessionState.rememberMe}
                onUpdateProfile={handleUpdateProfile}
                onToggleTheme={setTheme}
                onChangeBgPrefs={handleChangeBgPrefs}
                onResetWorkspaceData={handleResetWorkspaceData}
                onSignOut={handleSignOut}
              />
            )}
          </DashboardShell>

          <VideoPreviewModal
            video={previewVideo}
            sessionUrls={sessionUrls}
            onClose={() => setPreviewVideo(null)}
            onOpenAiStudio={(videoId) => {
              setSelectedVideoId(videoId);
              setActiveView('ai-studio');
            }}
            onOpenScheduler={(videoId) => {
              setSelectedVideoId(videoId);
              setActiveView('scheduler');
            }}
          />
        </>
      )}
    </div>
  );
}
