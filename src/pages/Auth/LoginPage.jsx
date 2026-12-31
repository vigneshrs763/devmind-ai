import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Github, Mail, Lock, Info } from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { Button } from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function LoginPage() {
  const navigate = useNavigate();
  const { enterDemoSession } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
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

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    window.setTimeout(() => {
      enterDemoSession({ email: email.trim() });
      setSubmitting(false);
      showToast({
        title: 'Entered Demo Workspace',
        description: 'Frontend preview only — no backend auth request was sent.',
        type: 'info',
      });
      navigate('/dashboard');
    }, 550);
  };

  const handleGitHubPlaceholder = () => {
    showToast({
      title: 'GitHub OAuth Not Connected Yet',
      description: 'Wire VITE_GITHUB_OAUTH_START_URL to your Express OAuth route in the backend phase.',
      type: 'info',
      duration: 4200,
    });
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to preview your DevMind AI workspace."
    >
      <div className="mb-5 rounded-xl border border-cyan-500/20 bg-cyan-500/[0.06] p-3 flex items-start gap-2.5 text-[11px] text-cyan-200/90">
        <Info className="h-4 w-4 shrink-0 mt-0.5 text-cyan-300" />
        <span>
          UI preview mode: submitting opens the local demo dashboard without connecting to a real
          authentication server.
        </span>
      </div>

      <Button
        variant="secondary"
        className="w-full"
        onClick={handleGitHubPlaceholder}
      >
        <Github className="h-4 w-4" />
        Continue with GitHub (OAuth Placeholder)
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
          {submitting ? 'Opening Preview...' : 'Sign in to Preview'}
        </Button>
      </form>

      <p className="mt-6 text-center text-xs text-slate-400">
        Don&apos;t have an account?{' '}
        <Link to="/signup" className="font-medium text-[var(--accent-secondary)] hover:underline">
          Create one
        </Link>
      </p>
    </AuthLayout>
  );
}
