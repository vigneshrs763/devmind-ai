import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Github, Mail, Lock, Database, AlertTriangle, ArrowRight } from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { Button } from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { startGitHubOAuth } from '../../services/githubService';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login, backendStatus, refreshBackendStatus } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!email.trim()) next.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = 'Enter a valid email address.';
    if (!password) next.password = 'Password is required.';
    else if (password.length < 6) next.password = 'Password must be at least 6 characters.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;
    setSubmitting(true);
    try {
      const user = await login({ email: email.trim(), password });
      showToast({
        title: `Welcome back, ${user.name}!`,
        description: 'Authenticated via Express + MongoDB.',
        type: 'success',
      });
      navigate('/dashboard');
    } catch (err) {
      setApiError(err.message || 'Unable to sign in.');
      await refreshBackendStatus();
    } finally {
      setSubmitting(false);
    }
  };

  const handleGitHubSignIn = () => {
    if (!backendStatus.githubOAuthConfigured) {
      showToast({
        title: 'GitHub OAuth Not Configured Yet',
        description: 'Add GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET in Render Environment Variables to enable real GitHub sign-in.',
        type: 'info',
        duration: 4500,
      });
      return;
    }
    startGitHubOAuth();
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in with your DevMind AI account backed by MongoDB."
    >
      {/* Live DB status banner */}
      {backendStatus.dbConnected ? (
        <div className="mb-5 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] p-3 flex items-center gap-2.5 text-[11px] text-emerald-200">
          <Database className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>
            Connected to MongoDB database: <strong className="font-mono">{backendStatus.database}</strong>
          </span>
        </div>
      ) : (
        <div className="mb-5 rounded-xl border border-amber-500/25 bg-amber-500/[0.06] p-3 flex items-start gap-2.5 text-[11px] text-amber-200/90">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-300" />
          <div className="space-y-1">
            <p className="font-medium text-amber-200">
              {backendStatus.reachable ? 'Backend online — MongoDB not connected yet' : 'Backend server offline'}
            </p>
            <p className="text-amber-200/80 leading-relaxed">
              Add <code className="font-mono">MONGODB_URI</code> to <code className="font-mono">server/.env</code> and run{' '}
              <code className="font-mono">npm run server:dev</code>.
            </p>
          </div>
        </div>
      )}

      {apiError && (
        <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
          {apiError}
        </div>
      )}

      <Button variant="secondary" className="w-full" onClick={handleGitHubSignIn}>
        <Github className="h-4 w-4" />
        Continue with GitHub
      </Button>

      <div className="my-5 flex items-center gap-3 text-[11px] uppercase tracking-wider text-slate-500">
        <span className="h-px flex-1 bg-white/[0.08]" />
        or with email
        <span className="h-px flex-1 bg-white/[0.08]" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">Email address</label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="developer@example.com"
              className="w-full h-10 rounded-xl border border-white/10 bg-[#0B0F1A] pl-10 pr-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-primary)] focus:ring-2 focus:ring-[var(--accent-primary)]/20"
            />
          </div>
          {errors.email && <p className="mt-1 text-xs text-rose-400">{errors.email}</p>}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-medium text-slate-300">Password</label>
            <Link to="/forgot-password" className="text-xs text-[var(--accent-secondary)] hover:underline">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full h-10 rounded-xl border border-white/10 bg-[#0B0F1A] pl-10 pr-10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-primary)] focus:ring-2 focus:ring-[var(--accent-primary)]/20"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-200"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && <p className="mt-1 text-xs text-rose-400">{errors.password}</p>}
        </div>

        <Button type="submit" loading={submitting} className="w-full mt-2">
          {submitting ? 'Signing in...' : 'Sign in'}
        </Button>
      </form>

      <div className="mt-5 flex flex-col gap-2 text-center text-xs text-slate-400">
        <p>
          Don&apos;t have an account?{' '}
          <Link to="/signup" className="font-medium text-[var(--accent-secondary)] hover:underline">
            Create one
          </Link>
        </p>
        <Link
          to="/dashboard"
          className="inline-flex items-center justify-center gap-1 text-[11px] text-slate-500 hover:text-slate-300 mt-1"
        >
          Explore workspace preview without signing in
          <ArrowRight className="h-3 w-3" />
        </Link>
      </div>
    </AuthLayout>
  );
}
