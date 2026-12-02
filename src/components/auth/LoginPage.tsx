import React, { useState } from 'react';
import type { BackgroundPreferences, PixelTheme, UserProfile } from '../../types';
import { PIXEL_THEME_UI } from '../../utils/pixelThemeStyles';
import { AuthLayout } from './AuthLayout';

interface LoginPageProps {
  initialEmail: string;
  initialRememberMe: boolean;
  bgPrefs: BackgroundPreferences;
  onChangeBgTheme: (theme: PixelTheme) => void;
  onBackToLanding: () => void;
  onNavigateRegister: () => void;
  onNavigateForgotPassword: () => void;
  onLoginSuccess: (payload: {
    user: UserProfile;
    rememberMe: boolean;
    expiresAt?: string;
  }) => void;
}

export function LoginPage({
  initialEmail,
  initialRememberMe,
  bgPrefs,
  onChangeBgTheme,
  onBackToLanding,
  onNavigateRegister,
  onNavigateForgotPassword,
  onLoginSuccess,
}: LoginPageProps) {
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(initialRememberMe);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const surface = PIXEL_THEME_UI[bgPrefs.pixelTheme];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          email: trimmedEmail,
          password,
          rememberMe,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Authentication failed.');
      }

      onLoginSuccess({
        user: {
          ...data.user,
          signedIn: true,
        },
        rememberMe: Boolean(data.rememberMe),
        expiresAt: data.expiresAt,
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to access your Toclks video publishing workspace."
      bgPrefs={bgPrefs}
      onChangeBgTheme={onChangeBgTheme}
      onBackToLanding={onBackToLanding}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <label className="flex flex-col gap-1.5">
          <span className={`font-label text-label-md ${surface.heading}`}>Email Address</span>
          <input
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="creator@example.com"
            className={`h-11 px-3.5 rounded-md border font-body text-body-md transition-colors ${surface.input}`}
          />
        </label>

        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="login-password-input"
              className={`font-label text-label-md ${surface.heading}`}
            >
              Password
            </label>
            <button
              type="button"
              onClick={onNavigateForgotPassword}
              className={`font-label text-label-sm hover:underline transition-colors ${surface.accentLink}`}
            >
              Forgot Password?
            </button>
          </div>
          <div className="relative flex items-center">
            <input
              id="login-password-input"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className={`w-full h-11 pl-3.5 pr-11 rounded-md border font-body text-body-md transition-colors ${surface.input}`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className={`absolute right-1.5 w-9 h-9 rounded-md flex items-center justify-center transition-colors ${surface.inputIconBtn}`}
            >
              <span className="material-symbols-outlined text-[20px]">
                {showPassword ? 'visibility_off' : 'visibility'}
              </span>
            </button>
          </div>
        </div>

        <label className="flex items-start gap-2.5 cursor-pointer select-none pt-0.5">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className={`mt-0.5 w-4 h-4 rounded ${surface.checkbox}`}
          />
          <span className="flex flex-col">
            <span className={`font-label text-label-md ${surface.heading}`}>Remember Me</span>
            <span className={`font-body text-body-sm ${surface.muted}`}>
              Restore your authenticated session automatically and remember your email on this
              device.
            </span>
          </span>
        </label>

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
          disabled={submitting}
          className={`h-11 px-5 rounded-md font-label text-label-lg transition-colors whitespace-nowrap disabled:opacity-60 ${surface.primaryBtn}`}
        >
          {submitting ? 'Signing In...' : 'Login'}
        </button>
      </form>

      <div className={`pt-3 border-t flex flex-col gap-2.5 ${surface.divider}`}>
        <div className="flex items-center justify-between gap-2 font-body text-body-sm">
          <span className={surface.body}>New to Toclks?</span>
          <button
            type="button"
            onClick={onNavigateRegister}
            className={`font-label text-label-md hover:underline transition-colors ${surface.accentLink}`}
          >
            Create Account
          </button>
        </div>
        <p className={`font-body text-body-sm ${surface.muted}`}>
          Authenticated sessions use server-verified HttpOnly cookies. Passwords are never saved in
          browser storage.
        </p>
      </div>
    </AuthLayout>
  );
}
