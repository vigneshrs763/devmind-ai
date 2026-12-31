import React, { useState } from 'react';
import {
  FolderKanban,
  Sparkles,
  Layers,
  Cpu,
  Map,
  CheckSquare,
  AlertTriangle,
  Download,
} from 'lucide-react';
import { PageTransition } from '../../components/common/PageTransition';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { generateProjectBlueprint } from '../../services/analyzerService';
import { API_ENDPOINTS, apiRequest } from '../../services/apiClient';
import { useAuth } from '../../context/AuthContext';
import { downloadJsonFile } from '../../utils/cn';
import { useToast } from '../../context/ToastContext';

const CATEGORIES = ['Full-Stack SaaS', 'AI / Developer Tool', 'Analytics Dashboard', 'API / Microservice', 'Mobile Companion'];
const LANGUAGES = ['TypeScript', 'JavaScript', 'Python', 'Go', 'Java'];
const EXPERIENCE_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Senior'];

export default function ProjectAnalyzerPage() {
  const { isAuthenticated, backendStatus } = useAuth();
  const { showToast } = useToast();
  const useLiveDb = isAuthenticated && backendStatus.dbConnected;
  const [form, setForm] = useState({
    name: 'PulseTrack API Monitor',
    description:
      'A real-time API uptime and latency intelligence dashboard for indie SaaS developers with alert routing and weekly reports.',
    category: 'Full-Stack SaaS',
    language: 'TypeScript',
    experience: 'Intermediate',
  });
  const [generating, setGenerating] = useState(false);
  const [blueprint, setBlueprint] = useState(null);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      showToast({ title: 'Please enter a project name', type: 'error' });
      return;
    }
    setGenerating(true);

    if (useLiveDb && backendStatus.geminiConfigured) {
      try {
        const plan = await apiRequest('/ai/project/plan', {
          method: 'POST',
          body: JSON.stringify(form),
        });
        setBlueprint(plan);
        showToast({
          title: 'Gemini Blueprint Saved to MongoDB',
          description: 'Generated live architecture, stack, roadmap, tasks & risks.',
          type: 'success',
        });
      } catch (err) {
        showToast({ title: 'Gemini generation failed — using preview', description: err.message, type: 'error' });
        const fallback = await generateProjectBlueprint(form);
        setBlueprint(fallback);
      } finally {
        setGenerating(false);
      }
      return;
    }

    const plan = await generateProjectBlueprint(form);
    if (useLiveDb) {
      apiRequest(API_ENDPOINTS.ai.projectPlans, {
        method: 'POST',
        body: JSON.stringify({
          name: form.name,
          description: form.description,
          category: form.category,
          language: form.language,
          experience: form.experience,
          source: plan.source,
          architecture: plan.architecture,
          techStack: plan.techStack,
          roadmap: plan.roadmap,
          tasks: plan.tasks,
          challenges: plan.challenges,
        }),
      }).catch(() => {});
    }
    window.setTimeout(() => {
      setBlueprint(plan);
      setGenerating(false);
      showToast({
        title: useLiveDb ? 'Blueprint Saved to MongoDB' : 'Project Blueprint Generated',
        description: 'Structured preview ready for export or backend AI expansion.',
        type: 'success',
      });
    }, 600);
  };

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold tracking-tight text-white">Project Analyzer</h1>
            <Badge tone={useLiveDb && backendStatus.geminiConfigured ? 'emerald' : 'cyan'}>
              {useLiveDb && backendStatus.geminiConfigured
                ? backendStatus.aiProvider === 'groq'
                  ? 'Groq AI Live'
                  : 'Gemini Live'
                : 'Blueprint Preview'}
            </Badge>
          </div>
          <p className="text-sm text-slate-400">
            Scope architecture, tech stack, roadmap, tasks, and engineering risks from a project brief.
          </p>
        </div>

        {blueprint && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              downloadJsonFile(`${form.name.toLowerCase().replace(/\s+/g, '-')}-plan.json`, blueprint);
              showToast({ title: 'Downloaded blueprint JSON', type: 'success' });
            }}
          >
            <Download className="h-3.5 w-3.5" />
            Export JSON
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Input Form */}
        <Card className="xl:col-span-4 h-fit">
          <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
            <FolderKanban className="h-4 w-4 text-[var(--accent-secondary)]" />
            Project Brief
          </h2>

          <form onSubmit={handleGenerate} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Project name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g., DevPulse Analytics"
                className="w-full h-10 rounded-xl border border-white/10 bg-[#0B0F1A] px-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-primary)]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Project description
              </label>
              <textarea
                rows={4}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe goals, users, and key workflows..."
                className="w-full rounded-xl border border-white/10 bg-[#0B0F1A] p-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-primary)] resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Project category
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full h-10 rounded-xl border border-white/10 bg-[#0B0F1A] px-3 text-sm text-white focus:outline-none focus:border-[var(--accent-primary)]"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Preferred language
                </label>
                <select
                  value={form.language}
                  onChange={(e) => setForm({ ...form, language: e.target.value })}
                  className="w-full h-10 rounded-xl border border-white/10 bg-[#0B0F1A] px-3 text-sm text-white focus:outline-none focus:border-[var(--accent-primary)]"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">
                  Experience level
                </label>
                <select
                  value={form.experience}
                  onChange={(e) => setForm({ ...form, experience: e.target.value })}
                  className="w-full h-10 rounded-xl border border-white/10 bg-[#0B0F1A] px-3 text-sm text-white focus:outline-none focus:border-[var(--accent-primary)]"
                >
                  {EXPERIENCE_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <Button type="submit" loading={generating} className="w-full">
              <Sparkles className="h-4 w-4" />
              Generate Project Plan
            </Button>
          </form>
        </Card>

        {/* Output Blueprint */}
        <div className="xl:col-span-8 space-y-5">
          {!blueprint ? (
            <Card className="h-full min-h-[420px] flex flex-col items-center justify-center text-center p-10 space-y-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-primary)]/15 border border-[var(--accent-primary)]/25 text-[var(--accent-secondary)]">
                <Layers className="h-7 w-7" />
              </div>
              <div className="max-w-md">
                <h3 className="text-lg font-semibold text-white">Structured Blueprint Awaits</h3>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-400 leading-relaxed">
                  Fill in the brief and click <strong className="text-slate-200">Generate Project Plan</strong> to preview suggested architecture, technology stack, roadmap, task breakdown, and potential challenges.
                </p>
              </div>
            </Card>
          ) : (
            <>
              {/* Suggested Architecture */}
              <Card className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-semibold text-white flex items-center gap-2">
                    <Layers className="h-4 w-4 text-violet-400" />
                    Suggested Architecture
                  </h3>
                  <Badge tone="purple">{blueprint.meta.category}</Badge>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {blueprint.architecture.map((item) => (
                    <div
                      key={item.layer}
                      className="rounded-xl border border-white/[0.07] bg-[#0B0F1A]/90 p-3.5"
                    >
                      <p className="text-xs font-semibold text-cyan-300">{item.layer}</p>
                      <p className="mt-1 text-xs text-slate-400 leading-relaxed">{item.detail}</p>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Tech Stack */}
              <Card className="space-y-3">
                <h3 className="text-base font-semibold text-white flex items-center gap-2">
                  <Cpu className="h-4 w-4 text-cyan-400" />
                  Technology Stack ({blueprint.meta.language})
                </h3>
                <div className="flex flex-wrap gap-2">
                  {blueprint.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-xl border border-white/10 bg-[#0B0F1A] px-3.5 py-2 text-xs font-mono text-slate-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </Card>

              {/* Development Roadmap */}
              <Card className="space-y-4">
                <h3 className="text-base font-semibold text-white flex items-center gap-2">
                  <Map className="h-4 w-4 text-emerald-400" />
                  Development Roadmap
                </h3>
                <div className="space-y-3">
                  {blueprint.roadmap.map((step) => (
                    <div
                      key={step.phase}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-[#0B0F1A]/80 p-3.5"
                    >
                      <div>
                        <p className="text-xs font-semibold text-white">{step.phase}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{step.goal}</p>
                      </div>
                      <Badge tone="cyan" className="w-fit shrink-0">
                        {step.duration}
                      </Badge>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Task Breakdown & Challenges */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <Card className="space-y-3">
                  <h3 className="text-base font-semibold text-white flex items-center gap-2">
                    <CheckSquare className="h-4 w-4 text-violet-400" />
                    Task Breakdown
                  </h3>
                  <div className="space-y-2.5">
                    {blueprint.tasks.map((task) => (
                      <div
                        key={task.title}
                        className="rounded-xl border border-white/[0.07] bg-[#0B0F1A]/80 p-3 flex items-start justify-between gap-3"
                      >
                        <p className="text-xs text-slate-200 leading-snug">{task.title}</p>
                        <span className="text-[10px] font-mono text-cyan-300 shrink-0">
                          {task.effort} • {task.owner}
                        </span>
                      </div>
                    ))}
                  </div>
                </Card>

                <Card className="space-y-3">
                  <h3 className="text-base font-semibold text-white flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-amber-400" />
                    Potential Challenges
                  </h3>
                  <div className="space-y-2.5">
                    {blueprint.challenges.map((ch) => (
                      <div
                        key={ch.title}
                        className="rounded-xl border border-amber-500/15 bg-amber-500/[0.04] p-3"
                      >
                        <p className="text-xs font-semibold text-amber-200">{ch.title}</p>
                        <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                          Mitigation: {ch.mitigation}
                        </p>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            </>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
