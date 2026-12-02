import React, { useState } from 'react';
import type { BackgroundPreferences, PixelTheme } from '../../types';
import { PIXEL_THEME_UI } from '../../utils/pixelThemeStyles';
import { AuthLayout } from './AuthLayout';

interface ForgotPasswordPageProps {
  initialEmail: string;
  bgPrefs: BackgroundPreferences;
  onChangeBgTheme: (theme: PixelTheme) => void;
  onBackToLanding: () => void;
  onNavigateLogin: () => void;
  onNavigateRegister: () => void;
}

export function ForgotPasswordPage({
  initialEmail,
  bgPrefs,
  onChangeBgTheme,
  onBackToLanding,
  onNavigateLogin,
  onNavigateRegister,
}: ForgotPasswordPageProps) {
  const [email, setEmail] = useState(initialEmail);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [resultMessage, setResultMessage] = useState('');

  const surface = PIXEL_THEME_UI[bgPrefs.pixelTheme];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResultMessage('');

    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({ email: trimmed }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Unable to submit reset request.');
      }
      setResultMessage(data.message);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Request failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter the email address associated with your Toclks account."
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

        {error && (
          <div
            role="alert"
            className={`rounded-md px-3.5 py-2.5 font-body text-body-sm ${surface.alertError}`}
          >
            {error}
          </div>
        )}

        {resultMessage && (
          <div className={`rounded-md px-3.5 py-3 font-body text-body-sm ${surface.alertInfo}`}>
            {resultMessage}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className={`h-11 px-5 rounded-md font-label text-label-lg transition-colors whitespace-nowrap disabled:opacity-60 ${surface.primaryBtn}`}
        >
          {submitting ? 'Checking...' : 'Request Password Reset'}
        </button>
      </form>

      <div
        className={`pt-3 border-t flex items-center justify-between gap-2 font-body text-body-sm ${surface.divider}`}
      >
        <button
          type="button"
          onClick={onNavigateLogin}
          className={`font-label text-label-md hover:underline transition-colors ${surface.accentLink}`}
        >
          Back to Login
        </button>
        <button
          type="button"
          onClick={onNavigateRegister}
          className={`font-label text-label-md transition-colors ${surface.navLink}`}
        >
          Create Account
        </button>
      </div>
    </AuthLayout>
  );
}
