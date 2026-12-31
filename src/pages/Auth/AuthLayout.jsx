import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, ShieldCheck, ArrowLeft } from 'lucide-react';
import { BrandLogo } from '../../components/common/BrandLogo';

export function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-[#080B14] text-slate-100 flex flex-col lg:flex-row relative overflow-hidden">
      {/* Ambient lighting */}
      <div className="pointer-events-none fixed inset-0 bg-grid-pattern bg-grid-size opacity-35" />
      <div className="pointer-events-none fixed -top-32 -left-24 h-96 w-96 rounded-full bg-violet-600/20 blur-[120px]" />
      <div className="pointer-events-none fixed bottom-0 right-0 h-96 w-96 rounded-full bg-cyan-500/15 blur-[130px]" />

      {/* Left Brand Showcase */}
      <div className="hidden lg:flex lg:w-[46%] flex-col justify-between p-12 relative z-10 border-r border-white/[0.06] bg-[#0B0F1A]/60 backdrop-blur-sm">
        <Link to="/" className="inline-flex">
          <BrandLogo size="lg" />
        </Link>

        <div className="max-w-md space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/25 bg-violet-500/10 px-3 py-1 text-xs text-violet-200">
            <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
            DevMind AI Workspace Preview
          </div>
          <h2 className="text-3xl font-bold tracking-tight text-white leading-tight">
            Build faster with clarity across code, commits, and architecture.
          </h2>
          <p className="text-sm text-slate-400 leading-relaxed">
            Your DevMind AI account, tasks, goals, chats, code analyses, project plans, and reports
            persist securely in MongoDB Atlas with bcrypt password hashing and httpOnly JWT sessions.
          </p>

          <div className="rounded-2xl border border-white/[0.08] bg-[#151C2C]/80 p-4 flex items-start gap-3">
            <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-white">Security-first architecture</p>
              <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                Passwords are salted and hashed with bcrypt before storage, and API secrets remain
                strictly inside your backend <code className="font-mono text-cyan-300">server/.env</code>.
              </p>
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-500">
          © {new Date().getFullYear()} DevMind AI • Full-Stack Developer Workspace
        </p>
      </div>

      {/* Right Form Panel */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-10 sm:px-6 relative z-10">
        <div className="w-full max-w-md mb-6 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to home
          </Link>
          <div className="lg:hidden">
            <BrandLogo size="sm" />
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="w-full max-w-md gradient-border rounded-3xl bg-[#101522]/90 p-7 sm:p-8 shadow-card backdrop-blur-xl"
        >
          <div className="mb-6">
            <h1 className="text-2xl font-bold tracking-tight text-white">{title}</h1>
            <p className="mt-1.5 text-sm text-slate-400">{subtitle}</p>
          </div>
          {children}
        </motion.div>
      </div>
    </div>
  );
}
