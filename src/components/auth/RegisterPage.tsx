import React, { useState } from 'react';
import type { BackgroundPreferences, PixelTheme, UserProfile } from '../../types';
import { PIXEL_THEME_UI } from '../../utils/pixelThemeStyles';
import { AuthLayout } from './AuthLayout';

interface RegisterPageProps {
  bgPrefs: BackgroundPreferences;
  onChangeBgTheme: (theme: PixelTheme) => void;
  onBackToLanding: () => void;
  onNavigateLogin: () => void;
  onRegisterSuccess: (payload: {
    user: UserProfile;
    rememberMe: boolean;
    expiresAt?: string;
  }) => void;
}

export function RegisterPage({
  bgPrefs,
  onChangeBgTheme,
  onBackToLanding,
  onNavigateLogin,
  onRegisterSuccess,
}: RegisterPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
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
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          name: name.trim(),
          email: trimmedEmail,
          password,
          rememberMe,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Registration failed.');
      }

      onRegisterSuccess({
        user: {
          ...data.user,
          signedIn: true,
        },
        rememberMe: Boolean(data.rememberMe),
        expiresAt: data.expiresAt,
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to create account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Set up your isolated Toclks studio account to begin publishing."
      bgPrefs={bgPrefs}
      onChangeBgTheme={onChangeBgTheme}
      onBackToLanding={onBackToLanding}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <label className="flex flex-col gap-1.5">
          <span className={`font-label text-label-md ${surface.heading}`}>
            Creator or Workspace Name
          </span>
          <input
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Studio North"
            className={`h-11 px-3.5 rounded-md border font-body text-body-md transition-colors ${surface.input}`}
          />
        </label>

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
          <label
            htmlFor="register-password-input"
            className={`font-label text-label-md ${surface.heading}`}
          >
            Password
          </label>
          <div className="relative flex items-center">
            <input
              id="register-password-input"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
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

        <label className="flex flex-col gap-1.5">
          <span className={`font-label text-label-md ${surface.heading}`}>Confirm Password</span>
          <input
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Re-enter your password"
            className={`h-11 px-3.5 rounded-md border font-body text-body-md transition-colors ${surface.input}`}
          />
        </label>

        <label className="flex items-center gap-2.5 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className={`w-4 h-4 rounded ${surface.checkbox}`}
          />
          <span className={`font-label text-label-md ${surface.heading}`}>
            Keep me signed in on this device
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
          {submitting ? 'Creating Account...' : 'Create Account'}
        </button>
      </form>

      <div
        className={`pt-3 border-t flex items-center justify-between gap-2 font-body text-body-sm ${surface.divider}`}
      >
        <span className={surface.body}>Already have an account?</span>
        <button
          type="button"
          onClick={onNavigateLogin}
          className={`font-label text-label-md hover:underline transition-colors ${surface.accentLink}`}
        >
          Sign In
        </button>
      </div>
    </AuthLayout>
  );
}
