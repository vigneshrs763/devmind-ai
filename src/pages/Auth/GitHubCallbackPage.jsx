import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Github, CheckCircle2, AlertCircle } from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { Button } from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { setAuthToken } from '../../services/apiClient';

export default function GitHubCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { refreshSession } = useAuth();
  const { showToast } = useToast();
  const handledRef = useRef(false);

  const [status, setStatus] = useState('loading');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (handledRef.current) return;
    handledRef.current = true;

    const errorParam = searchParams.get('error');

    if (errorParam) {
      setStatus('error');
      setErrorMessage(errorParam);
      return;
    }

    // Support token from query param, hash fragment, or existing httpOnly cookie
    const queryToken = searchParams.get('token');
    const hash = window.location.hash || '';
    const hashMatch = hash.match(/token=([^&]+)/);
    const hashToken = hashMatch ? decodeURIComponent(hashMatch[1]) : null;
    const token = queryToken || hashToken;

    // Immediately clean URL bar so token never lingers in browser history
    if (window.location.search || window.location.hash) {
      window.history.replaceState(null, '', window.location.pathname);
    }

    (async () => {
      if (token) {
        setAuthToken(token);
      }

      const user = await refreshSession();

      if (user) {
        setStatus('success');
        showToast({
          title: `GitHub verified: @${user.githubUsername || user.name}`,
          description: 'Signed in securely with access to your repositories.',
          type: 'success',
        });
        window.setTimeout(() => navigate('/github', { replace: true }), 500);
      } else {
        setAuthToken(null);
        setStatus('error');
        setErrorMessage('Could not verify your GitHub session. Please try signing in again.');
      }
    })();
  }, [searchParams, navigate, refreshSession, showToast]);

  return (
    <AuthLayout
      title={status === 'error' ? 'GitHub Sign-In Failed' : 'Connecting GitHub...'}
      subtitle={
        status === 'error'
          ? 'We could not complete GitHub verification.'
          : 'Verifying your GitHub identity and loading your DevMind workspace.'
      }
    >
      <div className="py-6 text-center space-y-4">
        {status === 'loading' && (
          <>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl accent-gradient-bg shadow-glow animate-pulse">
              <Github className="h-7 w-7 text-white" />
            </div>
            <p className="text-sm text-slate-300">Finalizing secure OAuth session...</p>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 border border-emerald-500/25 text-emerald-400">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <p className="text-sm text-emerald-200 font-medium">
              GitHub verified! Redirecting to your workspace...
            </p>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/15 border border-rose-500/25 text-rose-400">
              <AlertCircle className="h-7 w-7" />
            </div>
            <p className="text-xs text-rose-200 leading-relaxed">{errorMessage}</p>
            <div className="pt-2 flex flex-col gap-2">
              <Link to="/login">
                <Button className="w-full">Back to Sign in</Button>
              </Link>
              <Link to="/dashboard">
                <Button variant="secondary" className="w-full">
                  Open Workspace
                </Button>
              </Link>
            </div>
          </>
        )}
      </div>
    </AuthLayout>
  );
}
