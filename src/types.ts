export type PlatformId = 'youtube' | 'instagram' | 'facebook';

export type VideoStatus = 'draft' | 'ready' | 'scheduled' | 'published';

export type AppRoute =
  | 'landing'
  | 'login'
  | 'register'
  | 'forgot-password'
  | 'create-profile'
  | 'workspace';

export type AppView =
  | 'dashboard'
  | 'upload'
  | 'ai-studio'
  | 'library'
  | 'scheduler'
  | 'analytics'
  | 'accounts'
  | 'settings';

export type ThemeMode = 'light' | 'dark';

export type PixelTheme = 'nebula' | 'ocean' | 'sunset' | 'matrix';

export interface BackgroundPreferences {
  pixelTheme: PixelTheme;
  animated: boolean;
  intensity: number; // 0.3 to 1.0
}

export interface PlatformCopy {
  youtubeTitle: string;
  youtubeDescription: string;
  youtubeTags: string[];
  instagramCaption: string;
  instagramHashtags: string[];
  facebookCopy: string;
  facebookHashtags: string[];
  hookSuggestion?: string;
  titleVariations?: string[];
  thumbnailIdeas?: string[];
}

export interface VideoItem {
  id: string;
  title: string;
  fileName: string;
  fileSizeBytes: number;
  durationSeconds: number;
  width: number;
  height: number;
  mimeType: string;
  createdAt: string;
  status: VideoStatus;
  platforms: PlatformId[];
  notes: string;
  hasLocalBlob: boolean;
  copy: PlatformCopy;
}

export interface ScheduledPost {
  id: string;
  videoId: string;
  videoTitle: string;
  platforms: PlatformId[];
  scheduledDate: string; // YYYY-MM-DD
  scheduledTime: string; // HH:mm
  status: 'scheduled' | 'published';
  publishedAt?: string;
}

export interface ConnectedAccount {
  platform: PlatformId;
  connected: boolean;
  handle: string;
  channelName: string;
  defaultVisibility: 'Public' | 'Unlisted' | 'Followers';
  connectedAt?: string;
}

export interface WorkspaceNotification {
  id: string;
  title: string;
  detail: string;
  createdAt: string;
  read: boolean;
}

export interface UserProfile {
  name: string;
  email: string;
  creatorFocus?: string;
  signedIn: boolean;
  profileCompleted?: boolean;
  defaultTone: string;
  defaultPlatforms: PlatformId[];
}

export interface AuthSessionState {
  checked: boolean;
  authenticated: boolean;
  rememberMe: boolean;
  expiresAt?: string;
}

export interface GeneratedCopyResponse {
  titleVariations: string[];
  hookSuggestion: string;
  youtube: {
    title: string;
    description: string;
    tags: string[];
  };
  instagram: {
    caption: string;
    hashtags: string[];
  };
  facebook: {
    postCopy: string;
    hashtags: string[];
  };
  thumbnailIdeas: string[];
}
