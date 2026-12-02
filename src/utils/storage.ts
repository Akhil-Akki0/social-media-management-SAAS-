import type {
  BackgroundPreferences,
  ConnectedAccount,
  PlatformCopy,
  PlatformId,
  ScheduledPost,
  ThemeMode,
  UserProfile,
  VideoItem,
  WorkspaceNotification,
} from '../types';

const KEYS = {
  PROFILE_NAME: 'toclks_profile_name',
  USER_PROFILE: 'toclks_user_profile_meta',
  REMEMBER_ME: 'toclks_remember_me',
  REMEMBERED_EMAIL: 'toclks_remembered_email',
  BACKGROUND_PREFS: 'toclks_bg_prefs_v1',
  VIDEOS: 'toclks_videos_v1',
  SCHEDULED: 'toclks_scheduled_v1',
  ACCOUNTS: 'toclks_accounts_v1',
  NOTIFICATIONS: 'toclks_notifications_v1',
  THEME: 'toclks_theme_v1',
};

const DB_NAME = 'toclks_media_db';
const STORE_NAME = 'video_blobs';

export const DEFAULT_COPY: PlatformCopy = {
  youtubeTitle: '',
  youtubeDescription: '',
  youtubeTags: [],
  instagramCaption: '',
  instagramHashtags: [],
  facebookCopy: '',
  facebookHashtags: [],
  hookSuggestion: '',
  titleVariations: [],
  thumbnailIdeas: [],
};

export const DEFAULT_ACCOUNTS: ConnectedAccount[] = [
  {
    platform: 'youtube',
    connected: false,
    handle: '',
    channelName: 'YouTube',
    defaultVisibility: 'Public',
  },
  {
    platform: 'instagram',
    connected: false,
    handle: '',
    channelName: 'Instagram',
    defaultVisibility: 'Public',
  },
  {
    platform: 'facebook',
    connected: false,
    handle: '',
    channelName: 'Facebook',
    defaultVisibility: 'Public',
  },
];

export const DEFAULT_PROFILE: UserProfile = {
  name: '',
  email: '',
  creatorFocus: '',
  signedIn: false,
  profileCompleted: false,
  defaultTone: 'Clear & Engaging',
  defaultPlatforms: ['youtube', 'instagram', 'facebook'],
};

export const DEFAULT_BACKGROUND_PREFS: BackgroundPreferences = {
  pixelTheme: 'nebula',
  animated: true,
  intensity: 0.85,
};

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or sandbox errors
  }
}

export function loadBackgroundPreferences(): BackgroundPreferences {
  const stored = safeReadJson<Partial<BackgroundPreferences>>(
    KEYS.BACKGROUND_PREFS,
    DEFAULT_BACKGROUND_PREFS
  );
  const validThemes = ['nebula', 'ocean', 'sunset', 'matrix'] as const;
  const pixelTheme = validThemes.includes(stored.pixelTheme as typeof validThemes[number])
    ? (stored.pixelTheme as BackgroundPreferences['pixelTheme'])
    : DEFAULT_BACKGROUND_PREFS.pixelTheme;
  return {
    pixelTheme,
    animated: typeof stored.animated === 'boolean' ? stored.animated : true,
    intensity:
      typeof stored.intensity === 'number' && stored.intensity >= 0.3 && stored.intensity <= 1
        ? stored.intensity
        : DEFAULT_BACKGROUND_PREFS.intensity,
  };
}

export function saveBackgroundPreferences(prefs: BackgroundPreferences): void {
  safeWriteJson(KEYS.BACKGROUND_PREFS, prefs);
}

export function loadRememberMePreference(): { rememberMe: boolean; rememberedEmail: string } {
  try {
    const rememberMe = window.localStorage.getItem(KEYS.REMEMBER_ME) === 'true';
    const rememberedEmail = rememberMe
      ? window.localStorage.getItem(KEYS.REMEMBERED_EMAIL) || ''
      : '';
    return { rememberMe, rememberedEmail };
  } catch {
    return { rememberMe: false, rememberedEmail: '' };
  }
}

export function saveRememberMePreference(rememberMe: boolean, email: string): void {
  try {
    window.localStorage.setItem(KEYS.REMEMBER_ME, rememberMe ? 'true' : 'false');
    if (rememberMe && email.trim()) {
      window.localStorage.setItem(KEYS.REMEMBERED_EMAIL, email.trim().toLowerCase());
    } else {
      window.localStorage.removeItem(KEYS.REMEMBERED_EMAIL);
    }
  } catch {
    // Ignore storage errors
  }
}

export function loadUserProfile(): UserProfile {
  const stored = safeReadJson<Partial<UserProfile>>(KEYS.USER_PROFILE, DEFAULT_PROFILE);
  return { ...DEFAULT_PROFILE, ...stored, signedIn: false };
}

export function saveUserProfileMeta(profile: Omit<UserProfile, 'signedIn'>): void {
  safeWriteJson(KEYS.USER_PROFILE, profile);
  try {
    if (profile.name.trim()) {
      window.localStorage.setItem(KEYS.PROFILE_NAME, profile.name.trim());
    } else {
      window.localStorage.removeItem(KEYS.PROFILE_NAME);
    }
  } catch {
    // Ignore
  }
}

export function clearUserProfileMeta(): void {
  try {
    window.localStorage.removeItem(KEYS.USER_PROFILE);
    window.localStorage.removeItem(KEYS.PROFILE_NAME);
  } catch {
    // Ignore
  }
}

export function loadVideos(): VideoItem[] {
  return safeReadJson<VideoItem[]>(KEYS.VIDEOS, []);
}

export function saveVideos(videos: VideoItem[]): void {
  safeWriteJson(KEYS.VIDEOS, videos);
}

export function loadScheduledPosts(): ScheduledPost[] {
  return safeReadJson<ScheduledPost[]>(KEYS.SCHEDULED, []);
}

export function saveScheduledPosts(posts: ScheduledPost[]): void {
  safeWriteJson(KEYS.SCHEDULED, posts);
}

export function loadAccounts(): ConnectedAccount[] {
  const stored = safeReadJson<ConnectedAccount[]>(KEYS.ACCOUNTS, DEFAULT_ACCOUNTS);
  if (!Array.isArray(stored) || stored.length === 0) return DEFAULT_ACCOUNTS;
  return DEFAULT_ACCOUNTS.map((def) => {
    const found = stored.find((item) => item.platform === def.platform);
    return found ? { ...def, ...found } : def;
  });
}

export function saveAccounts(accounts: ConnectedAccount[]): void {
  safeWriteJson(KEYS.ACCOUNTS, accounts);
}

export function loadNotifications(): WorkspaceNotification[] {
  return safeReadJson<WorkspaceNotification[]>(KEYS.NOTIFICATIONS, []);
}

export function saveNotifications(items: WorkspaceNotification[]): void {
  safeWriteJson(KEYS.NOTIFICATIONS, items);
}

export function loadTheme(): ThemeMode {
  try {
    const raw = window.localStorage.getItem(KEYS.THEME);
    return raw === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function saveTheme(theme: ThemeMode): void {
  try {
    window.localStorage.setItem(KEYS.THEME, theme);
  } catch {
    // Ignore
  }
}

export function clearWorkspaceData(): void {
  try {
    window.localStorage.removeItem(KEYS.VIDEOS);
    window.localStorage.removeItem(KEYS.SCHEDULED);
    window.localStorage.removeItem(KEYS.ACCOUNTS);
    window.localStorage.removeItem(KEYS.NOTIFICATIONS);
  } catch {
    // Ignore
  }
  clearAllVideoBlobs().catch(() => {});
}

// IndexedDB helpers for storing actual local video file blobs across reloads
function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveVideoBlob(id: string, blob: Blob): Promise<void> {
  const db = await openMediaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(blob, id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getVideoBlob(id: string): Promise<Blob | null> {
  const db = await openMediaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const req = tx.objectStore(STORE_NAME).get(id);
    req.onsuccess = () => resolve((req.result as Blob | undefined) ?? null);
    req.onerror = () => reject(req.error);
  });
}

export async function deleteVideoBlob(id: string): Promise<void> {
  const db = await openMediaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function clearAllVideoBlobs(): Promise<void> {
  const db = await openMediaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export function formatDuration(seconds: number): string {
  if (!seconds || !Number.isFinite(seconds)) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function formatFileSize(bytes: number): string {
  if (!bytes) return '0 MB';
  const mb = bytes / (1024 * 1024);
  if (mb < 0.1) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${mb.toFixed(2)} MB`;
}

export function getPlatformLabel(platform: PlatformId): string {
  if (platform === 'youtube') return 'YouTube';
  if (platform === 'instagram') return 'Instagram';
  return 'Facebook';
}

export async function createSampleVideoFile(): Promise<File> {
  const canvas = document.createElement('canvas');
  canvas.width = 720;
  canvas.height = 406;
  const ctx = canvas.getContext('2d');

  if (!ctx || typeof canvas.captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
    throw new Error(
      'Browser video recording is unavailable. Please select a video file from your device.'
    );
  }

  const stream = canvas.captureStream(24);
  const mimeCandidates = ['video/webm;codecs=vp8', 'video/webm', 'video/mp4'];
  const mimeType = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || 'video/webm';
  const recorder = new MediaRecorder(stream, { mimeType });
  const chunks: BlobPart[] = [];

  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  const stopped = new Promise<Blob>((resolve) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
  });

  recorder.start();

  const totalMs = 3200;
  const start = performance.now();

  await new Promise<void>((resolve) => {
    function drawFrame(now: number) {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / totalMs);

      if (ctx) {
        const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        grad.addColorStop(0, '#E6DEFF');
        grad.addColorStop(0.5, '#DDF4FF');
        grad.addColorStop(1, '#FFE6EE');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.fillStyle = 'rgba(67, 43, 159, 0.12)';
        ctx.beginPath();
        ctx.arc(160 + t * 220, 140, 88, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(0, 103, 128, 0.12)';
        ctx.beginPath();
        ctx.arc(560 - t * 180, 280, 72, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
        ctx.beginPath();
        ctx.roundRect(72, 76, 576, 254, 24);
        ctx.fill();

        ctx.fillStyle = '#432B9F';
        ctx.font = 'bold 34px sans-serif';
        ctx.fillText('Toclks Studio Reel', 112, 168);

        ctx.fillStyle = '#484553';
        ctx.font = '20px sans-serif';
        ctx.fillText('Product walkthrough & creator update', 112, 212);

        ctx.fillStyle = '#EBEDFF';
        ctx.beginPath();
        ctx.roundRect(112, 256, 496, 10, 5);
        ctx.fill();

        ctx.fillStyle = '#432B9F';
        ctx.beginPath();
        ctx.roundRect(112, 256, Math.max(16, 496 * t), 10, 5);
        ctx.fill();
      }

      if (elapsed < totalMs) {
        requestAnimationFrame(drawFrame);
      } else {
        resolve();
      }
    }
    requestAnimationFrame(drawFrame);
  });

  recorder.stop();
  const blob = await stopped;
  return new File([blob], 'toclks_product_walkthrough.webm', { type: mimeType });
}
