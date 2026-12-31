import React from 'react';
import { Link } from 'react-router-dom';
import { Github, Mail, Globe } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';

export function PublicFooter() {
  return (
    <footer className="border-t border-white/[0.07] bg-[#070A12]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-2 space-y-4">
            <BrandLogo />
            <p className="max-w-sm text-sm text-slate-400 leading-relaxed">
              An intelligent AI-powered developer workspace uniting GitHub analytics, code
              intelligence, project planning, and focused productivity tracking.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-[11px] text-slate-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Frontend Preview • Ready for Node.js, MongoDB, Gemini &amp; GitHub API
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Platform
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/dashboard" className="hover:text-white transition-colors">
                  Dashboard Overview
                </Link>
              </li>
              <li>
                <Link to="/assistant" className="hover:text-white transition-colors">
                  AI Assistant
                </Link>
              </li>
              <li>
                <Link to="/github" className="hover:text-white transition-colors">
                  GitHub Intelligence
                </Link>
              </li>
              <li>
                <Link to="/code-analyzer" className="hover:text-white transition-colors">
                  Code Analyzer
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Workspace
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/project-analyzer" className="hover:text-white transition-colors">
                  Project Analyzer
                </Link>
              </li>
              <li>
                <Link to="/productivity" className="hover:text-white transition-colors">
                  Productivity
                </Link>
              </li>
              <li>
                <Link to="/reports" className="hover:text-white transition-colors">
                  Engineering Reports
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition-colors">
                  Sign in
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/[0.06] pt-6 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} DevMind AI. All demo metrics are illustrative.</p>
          <div className="flex items-center gap-4">
            <a href="#features" className="hover:text-slate-300 transition-colors" aria-label="Platform">
              <Globe className="h-4 w-4" />
            </a>
            <Link to="/github" className="hover:text-slate-300 transition-colors" aria-label="GitHub Intelligence">
              <Github className="h-4 w-4" />
            </Link>
            <Link to="/login" className="hover:text-slate-300 transition-colors" aria-label="Account">
              <Mail className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
