import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Github, Mail, Lock, User, Database, AlertTriangle } from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { Button } from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { startGitHubOAuth } from '../../services/githubService';

export default function SignupPage() {
  const navigate = useNavigate();
  const { register, backendStatus, refreshBackendStatus } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [githubUsername, setGithubUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!name.trim()) next.name = 'Full name is required.';
    if (!email.trim()) next.email = 'Email is required.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = 'Enter a valid email address.';
    if (!password) next.password = 'Password is required.';
    else if (password.length < 8) next.password = 'Use at least 8 characters.';
    if (confirmPassword !== password) next.confirmPassword = 'Passwords do not match.';
    if (githubUsername.trim() && !/^[a-zA-Z0-9-]+$/.test(githubUsername.trim().replace(/^@/, ''))) {
      next.githubUsername = 'Use only letters, numbers, and hyphens.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    if (!validate()) return;
    setSubmitting(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        githubUsername: githubUsername.trim().replace(/^@/, ''),
      });
      showToast({
        title: 'Account created in MongoDB!',
        description: 'Starter tasks, goals, reports, and chat session initialized.',
        type: 'success',
      });
      navigate('/dashboard');
    } catch (err) {
      setApiError(err.message || 'Unable to create account.');
      await refreshBackendStatus();
    } finally {
      setSubmitting(false);
    }
  };

  const handleGitHubSignUp = () => {
    if (!backendStatus.githubOAuthConfigured) {
      showToast({
        title: 'GitHub OAuth Not Configured Yet',
        description: 'Add GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET in Render Environment Variables to enable real GitHub sign-up.',
        type: 'info',
        duration: 4500,
      });
      return;
    }
    startGitHubOAuth();
  };

  return (
    <AuthLayout
      title="Create your workspace"
      subtitle="Register a real DevMind AI account persisted in MongoDB Atlas."
    >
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
          <p className="leading-relaxed">
            {backendStatus.reachable ? 'MongoDB not connected yet.' : 'Backend server offline.'} Add{' '}
            <code className="font-mono">MONGODB_URI</code> to <code className="font-mono">server/.env</code> and run{' '}
            <code className="font-mono">npm run server:dev</code>.
          </p>
        </div>
      )}

      {apiError && (
        <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
          {apiError}
        </div>
      )}

      <Button variant="secondary" className="w-full" onClick={handleGitHubSignUp}>
        <Github className="h-4 w-4" />
        Sign up with GitHub
      </Button>

      <div className="my-5 flex items-center gap-3 text-[11px] uppercase tracking-wider text-slate-500">
        <span className="h-px flex-1 bg-white/[0.08]" />
        or register with email
        <span className="h-px flex-1 bg-white/[0.08]" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">Full name</label>
          <div className="relative">
            <User className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Alex Morgan"
              className="w-full h-10 rounded-xl border border-white/10 bg-[#0B0F1A] pl-10 pr-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-primary)] focus:ring-2 focus:ring-[var(--accent-primary)]/20"
            />
          </div>
          {errors.name && <p className="mt-1 text-xs text-rose-400">{errors.name}</p>}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">Email address</label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@example.dev"
              className="w-full h-10 rounded-xl border border-white/10 bg-[#0B0F1A] pl-10 pr-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-primary)] focus:ring-2 focus:ring-[var(--accent-primary)]/20"
            />
          </div>
          {errors.email && <p className="mt-1 text-xs text-rose-400">{errors.email}</p>}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">
            GitHub username <span className="text-slate-500">(optional)</span>
          </label>
          <div className="relative">
            <Github className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <input
              type="text"
              value={githubUsername}
              onChange={(e) => setGithubUsername(e.target.value)}
              placeholder="your-github-username"
              className="w-full h-10 rounded-xl border border-white/10 bg-[#0B0F1A] pl-10 pr-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-primary)] focus:ring-2 focus:ring-[var(--accent-primary)]/20"
            />
          </div>
          {errors.githubUsername && <p className="mt-1 text-xs text-rose-400">{errors.githubUsername}</p>}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">Password</label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <input
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 8 characters"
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

        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1.5">Confirm password</label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <input
              type={showConfirm ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter password"
              className="w-full h-10 rounded-xl border border-white/10 bg-[#0B0F1A] pl-10 pr-10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-primary)] focus:ring-2 focus:ring-[var(--accent-primary)]/20"
            />
            <button
              type="button"
              onClick={() => setShowConfirm((prev) => !prev)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-200"
              aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
            >
              {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.confirmPassword && (
            <p className="mt-1 text-xs text-rose-400">{errors.confirmPassword}</p>
          )}
        </div>

        <Button type="submit" loading={submitting} className="w-full mt-2">
          {submitting ? 'Creating Account...' : 'Create Account'}
        </Button>
      </form>

      <p className="mt-6 text-center text-xs text-slate-400">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-[var(--accent-secondary)] hover:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
