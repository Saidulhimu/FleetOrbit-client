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
      logo_alignment?: 'left' | 'center';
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

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3.01h3.88c2.27-2.09 3.58-5.17 3.58-8.84Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.94-2.9l-3.88-3.01c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.28v3.1A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.29 14.29A7.2 7.2 0 0 1 4.91 12c0-.8.14-1.57.38-2.29V6.61H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4.01-3.1Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.23 0 12 0A12 12 0 0 0 1.28 6.61l4.01 3.1C6.23 6.87 8.88 4.76 12 4.76Z"
      />
    </svg>
  );
}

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
 * Full-width Google Sign-In button aligned identically with the primary form CTA
 * (parent form column is capped at <= 388px so Google GSI fills 100% cleanly).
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
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const buttonContainerRef = useRef<HTMLDivElement | null>(null);
  const [gsiReady, setGsiReady] = useState(false);
  const [busy, setBusy] = useState(false);

  const providersQuery = useQuery({
    queryKey: ['auth-providers'],
    queryFn: () => apiRequest<AuthProvidersResponse>('/auth/providers', { skipRefresh: true }),
    staleTime: 60_000,
    retry: 0,
  });

  const serverClientId =
    providersQuery.data?.data.googleEnabled && providersQuery.data.data.googleClientId
      ? providersQuery.data.data.googleClientId
      : '';
  const resolvedClientId = serverClientId || publicEnv.googleClientId || '';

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
        const measured = wrapperRef.current?.clientWidth || 388;
        const containerWidth = Math.min(400, Math.max(240, Math.floor(measured)));
        window.google.accounts.id.renderButton(buttonContainerRef.current, {
          theme: 'outline',
          size: 'large',
          text: mode === 'signup' ? 'signup_with' : 'continue_with',
          shape: 'rectangular',
          logo_alignment: 'left',
          width: containerWidth,
        });
        setGsiReady(true);
      })
      .catch(() => {
        setGsiReady(false);
      });

    return () => {
      cancelled = true;
    };
  }, [resolvedClientId, mode, onSuccess, onError]);

  const fallbackLabel = mode === 'signup' ? 'Sign up with Google' : 'Continue with Google';

  function handleFallbackClick() {
    if (!resolvedClientId) {
      onError(
        'Google Sign-In is waiting for GOOGLE_CLIENT_ID on the server. Restart the backend/frontend after setting env variables.',
      );
      return;
    }
    onError(
      'Google Sign-In button could not initialize. Please disable ad-blockers or refresh the page.',
    );
  }

  return (
    <div ref={wrapperRef} className="w-full">
      <div className="my-2.5 flex items-center">
        <div className="flex-grow border-t border-slate-200" />
        <span className="mx-3 shrink-0 text-[11px] font-medium text-slate-400">or</span>
        <div className="flex-grow border-t border-slate-200" />
      </div>

      <div
        ref={buttonContainerRef}
        className={
          gsiReady
            ? busy
              ? 'pointer-events-none flex min-h-[40px] w-full justify-center opacity-60'
              : 'flex min-h-[40px] w-full justify-center'
            : 'hidden'
        }
      />

      {!gsiReady && (
        <button
          type="button"
          onClick={handleFallbackClick}
          className="flex h-10 w-full items-center justify-center gap-2.5 rounded-md border border-slate-300 bg-white px-4 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
        >
          <GoogleMark />
          <span>{fallbackLabel}</span>
        </button>
      )}

      {busy && <p className="mt-1.5 text-center text-[11px] text-slate-500">Verifying account...</p>}
    </div>
  );
}
