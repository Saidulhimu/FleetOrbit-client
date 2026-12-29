'use client';

import { useEffect, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { publicEnv } from '@/config/env';
import { apiRequest } from '@/lib/api-client';
import { getErrorMessage } from '@/lib/errors';
import type { AuthUser } from '@/types/domain';

interface GoogleAccountsId {
  initialize: (config: {
    client_id: string;
    callback: (response: { credential?: string }) => void;
    auto_select?: boolean;
  }) => void;
  renderButton: (
    parent: HTMLElement,
    options: {
      theme?: 'outline' | 'filled_blue' | 'filled_black';
      size?: 'large' | 'medium' | 'small';
      text?: 'signin_with' | 'signup_with' | 'continue_with';
      shape?: 'rectangular' | 'pill';
      width?: number;
    },
  ) => void;
}

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: GoogleAccountsId;
      };
    };
  }
}

interface AuthProvidersResponse {
  googleEnabled: boolean;
  googleClientId: string | null;
}

const GSI_SCRIPT_ID = 'google-gsi-client';

function loadGoogleScript(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (window.google?.accounts?.id) {
      resolve();
      return;
    }

    const existing = document.getElementById(GSI_SCRIPT_ID) as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('Google script failed to load.')), {
        once: true,
      });
      return;
    }

    const script = document.createElement('script');
    script.id = GSI_SCRIPT_ID;
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Google script failed to load.'));
    document.head.appendChild(script);
  });
}

/**
 * Official Google Identity Services button (zero npm bundle overhead).
 * - Syncs configuration from either NEXT_PUBLIC_GOOGLE_CLIENT_ID or GET /auth/providers.
 * - Cleanly stays hidden when Google OAuth is not yet configured on the server.
 * - Sends the verified ID token to POST /api/v1/auth/google.
 */
export function GoogleSignInButton({
  mode = 'signin',
  onSuccess,
  onError,
}: {
  mode?: 'signin' | 'signup';
  onSuccess: (user: AuthUser) => void;
  onError: (message: string) => void;
}) {
  const buttonContainerRef = useRef<HTMLDivElement | null>(null);
  const [busy, setBusy] = useState(false);

  const providersQuery = useQuery({
    queryKey: ['auth-providers'],
    queryFn: () => apiRequest<AuthProvidersResponse>('/auth/providers', { skipRefresh: true }),
    staleTime: 10 * 60_000,
    retry: 0,
  });

  const resolvedClientId =
    providersQuery.data?.data.googleEnabled && providersQuery.data.data.googleClientId
      ? providersQuery.data.data.googleClientId
      : publicEnv.googleClientId && providersQuery.data?.data.googleEnabled !== false
        ? publicEnv.googleClientId
        : '';

  useEffect(() => {
    if (!resolvedClientId || !buttonContainerRef.current) return;
    let cancelled = false;

    void loadGoogleScript()
      .then(() => {
        if (cancelled || !buttonContainerRef.current || !window.google?.accounts?.id) return;

        window.google.accounts.id.initialize({
          client_id: resolvedClientId,
          auto_select: false,
          callback: async (response) => {
            const credential = response.credential;
            if (!credential) {
              onError('Google did not return a sign-in credential. Please try again.');
              return;
            }
            setBusy(true);
            try {
              const res = await apiRequest<{ user: AuthUser }>('/auth/google', {
                method: 'POST',
                body: { credential },
                skipRefresh: true,
              });
              onSuccess(res.data.user);
            } catch (error) {
              onError(getErrorMessage(error, 'Google sign-in failed. Please try again.'));
            } finally {
              setBusy(false);
            }
          },
        });

        buttonContainerRef.current.innerHTML = '';
        const containerWidth = Math.min(384, buttonContainerRef.current.clientWidth || 320);
        window.google.accounts.id.renderButton(buttonContainerRef.current, {
          theme: 'outline',
          size: 'large',
          text: mode === 'signup' ? 'signup_with' : 'continue_with',
          shape: 'rectangular',
          width: containerWidth,
        });
      })
      .catch(() => {
        // Stay unobtrusive if Google script is blocked by ad-blocker or offline network.
      });

    return () => {
      cancelled = true;
    };
  }, [resolvedClientId, mode, onSuccess, onError]);

  if (!resolvedClientId) {
    return null;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col items-center">
        <div
          ref={buttonContainerRef}
          className={busy ? 'pointer-events-none w-full opacity-60' : 'flex w-full justify-center'}
        />
        {busy && <p className="mt-2 text-xs text-muted">Verifying your Google account...</p>}
        {mode === 'signup' && (
          <p className="mt-2 text-center text-[11px] text-muted">
            New Google accounts are registered as Customer accounts only.
          </p>
        )}
      </div>

      <div className="relative flex items-center">
        <div className="flex-grow border-t border-border-subtle" />
        <span className="mx-3 shrink-0 text-[11px] font-medium uppercase tracking-wider text-muted">
          or continue with email
        </span>
        <div className="flex-grow border-t border-border-subtle" />
      </div>
    </div>
  );
}
