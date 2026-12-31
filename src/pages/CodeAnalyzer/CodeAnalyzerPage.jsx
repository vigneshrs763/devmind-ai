import React, { useRef, useState } from 'react';
import {
  Code2,
  Upload,
  Play,
  ShieldAlert,
  Bug,
  Gauge,
  BookOpen,
  Sparkles,
  CheckCircle2,
  RotateCcw,
  FileCode2,
  Info,
} from 'lucide-react';
import { PageTransition } from '../../components/common/PageTransition';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { SAMPLE_CODE_SNIPPETS } from '../../data/demoData';
import { analyzeCodeSnippet } from '../../services/analyzerService';
import { API_ENDPOINTS, apiRequest } from '../../services/apiClient';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { cn } from '../../utils/cn';

const LANGUAGES = ['JavaScript', 'TypeScript', 'Python', 'Go'];

const ANALYSIS_TYPES = [
  { id: 'Code quality', icon: Sparkles, desc: 'Maintainability & clarity' },
  { id: 'Bug detection', icon: Bug, desc: 'Risky patterns & edge cases' },
  { id: 'Performance', icon: Gauge, desc: 'Loops & complexity proxy' },
  { id: 'Security', icon: ShieldAlert, desc: 'Unsafe sinks & secrets' },
  { id: 'Code explanation', icon: BookOpen, desc: 'Structure & metrics overview' },
];

const SEVERITY_TONES = {
  high: 'rose',
  medium: 'amber',
  low: 'cyan',
  info: 'purple',
};

export default function CodeAnalyzerPage() {
  const { isAuthenticated, backendStatus } = useAuth();
  const { showToast } = useToast();
  const useLiveDb = isAuthenticated && backendStatus.dbConnected;
  const fileInputRef = useRef(null);

  const [language, setLanguage] = useState('JavaScript');
  const [analysisType, setAnalysisType] = useState('Code quality');
  const [code, setCode] = useState(SAMPLE_CODE_SNIPPETS.JavaScript);
  const [fileName, setFileName] = useState('sample.js');
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);

  const handleLanguageChange = (nextLang) => {
    setLanguage(nextLang);
    if (SAMPLE_CODE_SNIPPETS[nextLang] && (!code.trim() || Object.values(SAMPLE_CODE_SNIPPETS).includes(code))) {
      setCode(SAMPLE_CODE_SNIPPETS[nextLang]);
      const ext = { JavaScript: 'js', TypeScript: 'ts', Python: 'py', Go: 'go' }[nextLang] || 'txt';
      setFileName(`sample.${ext}`);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 250000) {
      showToast({ title: 'File too large for preview scanner (max 250 KB)', type: 'error' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setCode(String(reader.result || ''));
      setFileName(file.name);
      if (file.name.endsWith('.ts') || file.name.endsWith('.tsx')) setLanguage('TypeScript');
      else if (file.name.endsWith('.py')) setLanguage('Python');
      else if (file.name.endsWith('.go')) setLanguage('Go');
      else if (file.name.endsWith('.js') || file.name.endsWith('.jsx')) setLanguage('JavaScript');
      showToast({ title: `Loaded ${file.name}`, type: 'success', duration: 2000 });
    };
    reader.readAsText(file);
  };

  const handleAnalyze = async () => {
    if (!code.trim()) {
      showToast({ title: 'Paste or upload source code first', type: 'error' });
      return;
    }
    setAnalyzing(true);

    if (useLiveDb && backendStatus.geminiConfigured) {
      try {
        const analysis = await apiRequest('/ai/code/analyze', {
          method: 'POST',
          body: JSON.stringify({ fileName, code, language, analysisType }),
        });
        setResult(analysis);
        showToast({
          title: 'Gemini AI Scan Complete',
          description: `Score ${analysis.score}/100 • Saved to MongoDB.`,
          type: 'success',
        });
      } catch (err) {
        showToast({ title: 'Gemini scan failed — using local checks', description: err.message, type: 'error' });
        const fallback = await analyzeCodeSnippet({ code, language, analysisType });
        setResult(fallback);
      } finally {
        setAnalyzing(false);
      }
      return;
    }

    const analysis = await analyzeCodeSnippet({ code, language, analysisType });
    if (useLiveDb) {
      apiRequest(API_ENDPOINTS.ai.codeSave, {
        method: 'POST',
        body: JSON.stringify({ fileName, language, analysisType, ...analysis }),
      }).catch(() => {});
    }
    window.setTimeout(() => {
      setResult(analysis);
      setAnalyzing(false);
      showToast({
        title: useLiveDb ? 'Scan Saved to MongoDB' : 'Local Heuristic Scan Complete',
        description: `Score ${analysis.score}/100 • ${analysis.findings.length} note(s) surfaced.`,
        type: 'success',
      });
    }, 550);
  };

  const lineNumbers = code.split('\n').map((_, i) => i + 1);

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold tracking-tight text-white">Code Analyzer</h1>
            <Badge tone={useLiveDb && backendStatus.geminiConfigured ? 'emerald' : 'amber'}>
              {useLiveDb && backendStatus.geminiConfigured
                ? backendStatus.aiProvider === 'groq'
                  ? 'Groq AI Live'
                  : 'Gemini Live'
                : 'Local Heuristics Preview'}
            </Badge>
          </div>
          <p className="text-sm text-slate-400">
            Paste source code or upload a file to inspect patterns across quality, bugs, performance, security, and explanation.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".js,.jsx,.ts,.tsx,.py,.go,.java,.txt,.json"
            onChange={handleFileUpload}
            className="hidden"
          />
          <Button variant="secondary" size="sm" onClick={() => fileInputRef.current?.click()}>
            <Upload className="h-3.5 w-3.5" />
            Upload File
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setCode(SAMPLE_CODE_SNIPPETS[language] || '');
              setResult(null);
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </Button>
        </div>
      </div>

      {/* Analysis Category Selector */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {ANALYSIS_TYPES.map((cat) => {
          const Icon = cat.icon;
          const active = analysisType === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setAnalysisType(cat.id)}
              className={cn(
                'rounded-2xl border p-3.5 text-left transition-all',
                active
                  ? 'bg-[var(--accent-primary)]/15 border-[var(--accent-primary)]/50 shadow-glow'
                  : 'bg-[#101522]/90 border-white/[0.08] hover:border-white/20'
              )}
            >
              <Icon
                className={cn(
                  'h-4 w-4 mb-2',
                  active ? 'text-[var(--accent-secondary)]' : 'text-slate-400'
                )}
              />
              <p className="text-xs font-semibold text-white">{cat.id}</p>
              <p className="text-[11px] text-slate-500 mt-0.5">{cat.desc}</p>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Code Editor Pane */}
        <div className="xl:col-span-7 glass-card rounded-2xl overflow-hidden flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] bg-[#0B0F1A] px-4 py-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <FileCode2 className="h-4 w-4 text-[var(--accent-secondary)] shrink-0" />
              <span className="text-xs font-mono text-slate-300 truncate">{fileName}</span>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={language}
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="h-8 rounded-lg border border-white/10 bg-[#151C2C] px-2.5 text-xs text-slate-200 focus:outline-none focus:border-[var(--accent-primary)]"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
              <Button size="sm" loading={analyzing} onClick={handleAnalyze}>
                <Play className="h-3.5 w-3.5" />
                Analyze Code
              </Button>
            </div>
          </div>

          <div className="flex flex-1 min-h-[380px] bg-[#070A12] font-mono text-xs leading-6 overflow-auto scrollbar-thin">
            <div className="select-none border-r border-white/[0.06] bg-[#0B0F1A]/60 px-3 py-4 text-right text-slate-600 min-w-[44px]">
              {lineNumbers.map((n) => (
                <div key={n}>{n}</div>
              ))}
            </div>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              spellCheck={false}
              placeholder="Paste your source code here..."
              className="flex-1 w-full bg-transparent p-4 text-slate-100 placeholder:text-slate-600 focus:outline-none resize-none leading-6 min-h-[380px]"
            />
          </div>
        </div>

        {/* Analysis Results Pane */}
        <Card className="xl:col-span-5 flex flex-col gap-4 max-h-[540px] overflow-y-auto scrollbar-thin">
          <div className="flex items-center justify-between border-b border-white/[0.07] pb-3">
            <div>
              <h2 className="text-base font-semibold text-white">Analysis Output</h2>
              <p className="text-xs text-slate-400">Category: {analysisType}</p>
            </div>
            {result && (
              <div className="text-right">
                <span className="text-2xl font-bold font-mono text-white">{result.score}</span>
                <span className="text-xs text-slate-500">/100</span>
              </div>
            )}
          </div>

          <div
            className={cn(
              'rounded-xl border p-3 flex items-start gap-2 text-[11px]',
              result?.source === 'gemini-live' || result?.source === 'groq-live' || (useLiveDb && backendStatus.geminiConfigured)
                ? 'border-emerald-500/25 bg-emerald-500/[0.06] text-emerald-200'
                : 'border-amber-500/20 bg-amber-500/[0.06] text-amber-200/90'
            )}
          >
            <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" />
            <span>
              {useLiveDb && backendStatus.geminiConfigured
                ? `Powered by live ${backendStatus.aiProvider === 'groq' ? 'Groq AI' : 'Gemini AI'} via your Express backend. Every scan is saved to MongoDB.`
                : 'Runs deterministic browser-side checks. Sign in with an AI key configured in server/.env for live AI reviews.'}
            </span>
          </div>

          {!result ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-10 text-slate-400 space-y-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.05] border border-white/10">
                <Code2 className="h-6 w-6 text-[var(--accent-secondary)]" />
              </div>
              <p className="text-sm font-medium text-white">Ready to scan your snippet</p>
              <p className="text-xs max-w-xs leading-relaxed">
                Click <strong className="text-slate-200">Analyze Code</strong> to run client-side static checks and complexity metrics.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Metrics Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {[
                  ['Lines', result.metrics.lines],
                  ['Active', result.metrics.activeLines],
                  ['Comments', result.metrics.commentRatio],
                  ['Complexity', result.metrics.complexity],
                ].map(([label, val]) => (
                  <div
                    key={label}
                    className="rounded-xl border border-white/[0.07] bg-[#0B0F1A] p-2.5 text-center"
                  >
                    <p className="text-[10px] text-slate-500">{label}</p>
                    <p className="text-xs font-semibold text-white font-mono mt-0.5">{val}</p>
                  </div>
                ))}
              </div>

              <p className="text-xs text-slate-300 leading-relaxed bg-[#0B0F1A]/80 rounded-xl p-3.5 border border-white/[0.06]">
                {result.summary}
              </p>

              {/* Findings */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Findings ({result.findings.length})
                </h3>
                {result.findings.length === 0 ? (
                  <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/[0.06] p-4 flex items-center gap-3 text-xs text-emerald-200">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    No heuristic issues detected in this snippet.
                  </div>
                ) : (
                  result.findings.map((finding, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-white/[0.08] bg-[#0C111E] p-3.5 space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <Badge tone={SEVERITY_TONES[finding.severity] || 'slate'}>
                          {finding.severity.toUpperCase()} • {finding.category}
                        </Badge>
                        {finding.line > 0 && (
                          <span className="text-[10px] font-mono text-slate-500">
                            Line {finding.line}
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-semibold text-white">{finding.title}</p>
                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        {finding.description}
                      </p>
                      <p className="text-[11px] text-cyan-300/90 pt-1">
                        Suggestion: {finding.suggestion}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </Card>
      </div>
    </PageTransition>
  );
}
