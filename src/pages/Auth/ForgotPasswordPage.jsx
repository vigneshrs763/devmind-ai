import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, CheckCircle2, ArrowLeft } from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { Button } from '../../components/common/Button';
import { useToast } from '../../context/ToastContext';

export default function ForgotPasswordPage() {
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    setError('');
    setSent(true);
    showToast({
      title: 'Reset Flow Simulated',
      description: 'No email was actually sent (backend mail service not connected).',
      type: 'info',
    });
  };

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your email address to preview the password recovery flow."
    >
      {sent ? (
        <div className="text-center py-4 space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 border border-emerald-500/25 text-emerald-400">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <h3 className="text-base font-semibold text-white">Flow preview complete</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            In production, a time-limited reset link would be dispatched to{' '}
            <span className="text-white font-medium">{email}</span> via your backend email service.
          </p>
          <div className="pt-2 flex flex-col gap-2">
            <Link to="/login">
              <Button className="w-full">Return to Sign in</Button>
            </Link>
            <Button variant="ghost" size="sm" onClick={() => setSent(false)}>
              Try another email
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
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
            {error && <p className="mt-1 text-xs text-rose-400">{error}</p>}
          </div>

          <Button type="submit" className="w-full">
            Preview Reset Instructions
          </Button>

          <Link
            to="/login"
            className="mt-4 flex items-center justify-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Sign in
          </Link>
        </form>
      )}
    </AuthLayout>
  );
}
