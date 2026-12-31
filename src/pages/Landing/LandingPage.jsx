import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Bot,
  Github,
  Code2,
  BarChart3,
  FolderKanban,
  Gauge,
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  Zap,
  GitBranch,
  Terminal,
  Layers,
  Cpu,
  ArrowUpRight,
} from 'lucide-react';
import { PublicNavbar } from '../../components/layout/PublicNavbar';
import { PublicFooter } from '../../components/layout/PublicFooter';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { SectionHeader } from '../../components/common/SectionHeader';
import { AnimatedCounter } from '../../components/common/AnimatedCounter';

const FEATURES = [
  {
    title: 'AI Developer Assistant',
    description:
      'Conversational coding workspace with structured code blocks, prompt presets, chat history, and copy-ready snippets.',
    icon: Bot,
    gradient: 'from-violet-500/25 via-purple-500/10 to-transparent',
    iconClass: 'text-violet-300 bg-violet-500/15 border-violet-500/25',
    route: '/assistant',
  },
  {
    title: 'GitHub Intelligence',
    description:
      'Visual contribution heatmaps, commit trends, language breakdowns, and repository health scores built for GitHub OAuth.',
    icon: Github,
    gradient: 'from-cyan-500/25 via-sky-500/10 to-transparent',
    iconClass: 'text-cyan-300 bg-cyan-500/15 border-cyan-500/25',
    route: '/github',
  },
  {
    title: 'Code Intelligence',
    description:
      'Editor-grade analyzer for code quality, bug detection, performance, security checks, and instant explanations.',
    icon: Code2,
    gradient: 'from-indigo-500/25 via-violet-500/10 to-transparent',
    iconClass: 'text-indigo-300 bg-indigo-500/15 border-indigo-500/25',
    route: '/code-analyzer',
  },
  {
    title: 'Developer Analytics',
    description:
      'Understand your engineering velocity, weekly coding cadence, focus distribution, and score progression at a glance.',
    icon: BarChart3,
    gradient: 'from-emerald-500/20 via-cyan-500/10 to-transparent',
    iconClass: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/25',
    route: '/dashboard',
  },
  {
    title: 'AI Project Analyzer',
    description:
      'Turn raw product ideas into architecture layers, tech stack recommendations, sprint roadmaps, and risk mitigations.',
    icon: FolderKanban,
    gradient: 'from-fuchsia-500/20 via-violet-500/10 to-transparent',
    iconClass: 'text-fuchsia-300 bg-fuchsia-500/15 border-fuchsia-500/25',
    route: '/project-analyzer',
  },
  {
    title: 'Productivity Tracking',
    description:
      'Daily coding goals, task management, streak tracking, achievement badges, and actionable weekly engineering digests.',
    icon: Gauge,
    gradient: 'from-amber-500/20 via-orange-500/10 to-transparent',
    iconClass: 'text-amber-300 bg-amber-500/15 border-amber-500/25',
    route: '/productivity',
  },
];

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Connect your workspace',
    description:
      'Launch the preview workspace instantly or connect GitHub OAuth once your Express backend is wired.',
    icon: GitBranch,
  },
  {
    step: '02',
    title: 'Analyze code & repositories',
    description:
      'Inspect snippets, map project architecture, and surface commit velocity across your engineering stack.',
    icon: Cpu,
  },
  {
    step: '03',
    title: 'Ship with clarity & focus',
    description:
      'Track daily coding goals, review weekly digests, and iterate faster with an AI-ready developer companion.',
    icon: Zap,
  },
];

const WHY_POINTS = [
  {
    title: 'Built for flow state',
    desc: 'Keyboard-friendly navigation, calm dark surfaces, and zero cluttered dashboard noise.',
    icon: Terminal,
  },
  {
    title: 'Clean backend-ready architecture',
    desc: 'Demo data is isolated in its own layer so Node.js, MongoDB, Gemini, and GitHub APIs drop right in.',
    icon: Layers,
  },
  {
    title: 'Transparent & security-first',
    desc: 'No exposed API keys in client code, honest simulation indicators, and OAuth-ready contracts.',
    icon: ShieldCheck,
  },
];

const PREVIEW_BARS = [42, 65, 58, 86, 74, 52, 91, 68, 79, 95, 64, 83];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#080B14] text-slate-100 relative overflow-x-clip">
      <PublicNavbar />

      {/* Background ambient gradients + subtle grid */}
      <div className="pointer-events-none fixed inset-0 bg-grid-pattern bg-grid-size opacity-40" />
      <div className="pointer-events-none fixed -top-32 left-1/2 -translate-x-1/2 h-[540px] w-[960px] rounded-full bg-violet-600/20 blur-[140px]" />
      <div className="pointer-events-none fixed top-[35%] -right-40 h-[460px] w-[520px] rounded-full bg-cyan-500/15 blur-[130px]" />

      <main className="relative z-10">
        {/* Hero */}
        <section id="home" className="mx-auto max-w-7xl px-4 pt-16 pb-20 sm:px-6 lg:px-8 lg:pt-24">
          <div className="text-center max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-1.5 text-xs font-medium text-violet-200 mb-7"
            >
              <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
              Next-generation AI developer intelligence platform
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.06 }}
              className="text-4xl sm:text-6xl lg:text-[68px] font-extrabold tracking-tight leading-[1.06]"
            >
              <span className="text-white">Your Intelligence.</span>
              <br />
              <span className="gradient-text">Your Code. Your Growth.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.12 }}
              className="mx-auto mt-6 max-w-2xl text-base sm:text-lg text-slate-400 leading-relaxed"
            >
              An intelligent developer workspace that helps you understand code, analyze
              repositories, improve productivity and accelerate your development journey.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.18 }}
              className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3.5"
            >
              <Link to="/dashboard">
                <Button size="lg" className="w-full sm:w-auto px-7">
                  Explore Platform
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/signup">
                <Button variant="secondary" size="lg" className="w-full sm:w-auto px-7">
                  Get Started
                </Button>
              </Link>
            </motion.div>

            {/* Animated Statistics Strip */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.24 }}
              className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto"
            >
              {[
                { label: 'Core Modules', value: 8, suffix: '' },
                { label: 'Demo Commits Modeled', value: 1482, suffix: '+' },
                { label: 'Analyzer Categories', value: 5, suffix: '' },
                { label: 'Developer Score Goal', value: 91, suffix: '/100' },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-white/[0.08] bg-[#101522]/75 px-4 py-3.5 backdrop-blur-md"
                >
                  <div className="text-xl sm:text-2xl font-bold text-white font-mono">
                    <AnimatedCounter value={item.value} suffix={item.suffix} duration={1100} />
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400">{item.label}</div>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Animated Developer Dashboard Preview + Floating AI Elements */}
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="relative mx-auto mt-16 max-w-5xl"
          >
            {/* Floating AI Suggestion Card Left */}
            <div className="hidden lg:flex animate-float-slow absolute -left-8 top-14 z-20 w-64 flex-col gap-2 glass rounded-2xl p-4 shadow-glow border border-violet-500/25">
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-violet-500/20 text-violet-300">
                  <Bot className="h-3.5 w-3.5" />
                </span>
                AI Code Insight
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Replace nested <code className="font-mono text-cyan-300">.find()</code> loop with a{' '}
                <code className="font-mono text-violet-300">Map</code> lookup to cut latency.
              </p>
              <span className="text-[10px] font-mono text-emerald-400">Preview suggestion • O(n)</span>
            </div>

            {/* Floating Streak Pill Right */}
            <div className="hidden lg:flex animate-float-delayed absolute -right-6 bottom-12 z-20 items-center gap-3 glass rounded-2xl px-4 py-3 shadow-glow-cyan border border-cyan-500/25">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300">
                <Zap className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-white">23-day streak</p>
                <p className="text-[11px] text-slate-400">+18.4% weekly cadence</p>
              </div>
            </div>

            {/* Main Dashboard Shell Mock */}
            <div className="gradient-border rounded-3xl bg-[#0E1320]/95 p-2 shadow-card backdrop-blur-xl">
              <div className="rounded-[20px] bg-[#0B0F1A] border border-white/[0.06] overflow-hidden">
                {/* Mock Window Header */}
                <div className="flex items-center justify-between border-b border-white/[0.06] px-5 py-3 bg-[#101522]/80">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-rose-500/70" />
                    <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
                    <span className="ml-3 text-xs font-mono text-slate-400">
                      devmind.workspace / overview
                    </span>
                  </div>
                  <Badge tone="cyan">Interactive Preview</Badge>
                </div>

                {/* Mock Interior */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 p-5">
                  <div className="md:col-span-3 space-y-2 border-r-0 md:border-r md:border-white/[0.06] md:pr-4">
                    {['Overview', 'AI Assistant', 'GitHub Intel', 'Code Analyzer', 'Project Plan', 'Productivity'].map(
                      (label, idx) => (
                        <div
                          key={label}
                          className={`rounded-xl px-3 py-2 text-xs font-medium ${
                            idx === 0
                              ? 'bg-violet-500/15 text-white border border-violet-500/25'
                              : 'text-slate-400'
                          }`}
                        >
                          {label}
                        </div>
                      )
                    )}
                  </div>

                  <div className="md:col-span-9 space-y-4">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {[
                        ['Repos', '42', 'text-violet-300'],
                        ['Commits', '1,482', 'text-cyan-300'],
                        ['Streak', '23d', 'text-amber-300'],
                        ['Score', '91', 'text-emerald-300'],
                      ].map(([label, val, color]) => (
                        <div
                          key={label}
                          className="rounded-xl border border-white/[0.06] bg-[#151C2C]/90 p-3"
                        >
                          <p className="text-[10px] uppercase tracking-wider text-slate-500">{label}</p>
                          <p className={`mt-1 text-lg font-bold font-mono ${color}`}>{val}</p>
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2 rounded-xl border border-white/[0.06] bg-[#151C2C]/80 p-4">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-xs font-medium text-slate-200">
                            Commit Velocity (Demo)
                          </span>
                          <span className="text-[11px] font-mono text-cyan-300">+18.4%</span>
                        </div>
                        <div className="flex items-end gap-2 h-28">
                          {PREVIEW_BARS.map((height, i) => (
                            <motion.div
                              key={i}
                              initial={{ scaleY: 0 }}
                              whileInView={{ scaleY: 1 }}
                              viewport={{ once: true }}
                              transition={{ duration: 0.45, delay: i * 0.03 }}
                              style={{ height: `${height}%`, transformOrigin: 'bottom' }}
                              className="flex-1 rounded-t-md bg-gradient-to-t from-violet-600/80 via-violet-400/80 to-cyan-300/90"
                            />
                          ))}
                        </div>
                      </div>

                      <div className="rounded-xl border border-white/[0.06] bg-[#151C2C]/80 p-4 font-mono text-[11px] leading-relaxed text-slate-300 overflow-hidden">
                        <p className="text-slate-500 mb-2">// snippet.ts</p>
                        <p>
                          <span className="text-violet-400">const</span> score ={' '}
                          <span className="text-cyan-300">analyze</span>(repo);
                        </p>
                        <p className="mt-1">
                          <span className="text-violet-400">if</span> (score &gt;{' '}
                          <span className="text-amber-300">90</span>) &#123;
                        </p>
                        <p className="pl-3 text-emerald-300">ship(&#39;v2.0&#39;);</p>
                        <p>&#125;</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Features Grid */}
        <section id="features" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <SectionHeader
            badge="Core Capabilities"
            title="Everything a modern developer needs in one workspace"
            description="Six focused intelligence modules designed to replace scattered tabs, static spreadsheets, and generic admin templates."
          />

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((feature, idx) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                >
                  <Link
                    to={feature.route}
                    className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-[#151C2C]/90 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-violet-500/40 hover:shadow-glow"
                  >
                    <div
                      className={`pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b ${feature.gradient} opacity-60 transition-opacity duration-300 group-hover:opacity-100`}
                    />
                    <div className="relative flex items-center justify-between">
                      <div
                        className={`flex h-11 w-11 items-center justify-center rounded-xl border ${feature.iconClass}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <ArrowUpRight className="h-4 w-4 text-slate-500 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-cyan-300" />
                    </div>
                    <h3 className="relative mt-5 text-lg font-semibold text-white">
                      {feature.title}
                    </h3>
                    <p className="relative mt-2 text-sm text-slate-400 leading-relaxed flex-1">
                      {feature.description}
                    </p>
                    <span className="relative mt-5 inline-flex items-center text-xs font-medium text-cyan-300">
                      Open module →
                    </span>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <SectionHeader
            badge="Workflow"
            title="From repository insight to shipped code in three steps"
            description="Start exploring immediately with rich demo telemetry, then seamlessly connect your backend services when ready."
          />

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            {HOW_IT_WORKS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.08 }}
                  className="glass-card rounded-2xl p-6 relative overflow-hidden"
                >
                  <span className="absolute right-5 top-4 text-5xl font-black text-white/[0.04] font-mono">
                    {item.step}
                  </span>
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl accent-gradient-bg text-white shadow-glow">
                    <Icon className="h-5 w-5" />
                  </div>
                  <p className="mt-5 text-[11px] font-mono uppercase tracking-widest text-cyan-300">
                    Step {item.step}
                  </p>
                  <h3 className="mt-1.5 text-lg font-semibold text-white">{item.title}</h3>
                  <p className="mt-2 text-sm text-slate-400 leading-relaxed">{item.description}</p>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Why DevMind AI & Feature Highlights */}
        <section id="about" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-6">
              <SectionHeader
                align="left"
                badge="Why DevMind AI"
                title="Crafted like a funded developer product, architected for real APIs"
                description="Every screen, chart, and service wrapper is structured so you can evolve from frontend preview to production Node.js, Express, MongoDB, Gemini, and GitHub integrations cleanly."
              />

              <div className="space-y-4">
                {WHY_POINTS.map((point) => {
                  const Icon = point.icon;
                  return (
                    <div
                      key={point.title}
                      className="flex items-start gap-4 rounded-2xl border border-white/[0.07] bg-[#101522]/80 p-4"
                    >
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/15 border border-violet-500/25 text-violet-300 shrink-0">
                        <Icon className="h-4.5 w-4.5" />
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-white">{point.title}</h4>
                        <p className="mt-1 text-xs sm:text-sm text-slate-400 leading-relaxed">
                          {point.desc}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="gradient-border rounded-3xl bg-[#101522]/90 p-6 sm:p-8 shadow-card">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-base font-semibold text-white">Architecture Readiness</h3>
                  <Badge tone="emerald">Frontend Complete</Badge>
                </div>

                <div className="space-y-3 font-mono text-xs">
                  {[
                    ['React + Vite + Tailwind', 'Live UI Shell', true],
                    ['Framer Motion & Recharts', 'Smooth UX & Analytics', true],
                    ['Isolated Demo Data Layer', 'src/data/demoData.js', true],
                    ['Node.js + Express + MongoDB', 'Contracts Ready', false],
                    ['Gemini API & GitHub OAuth', 'Server Proxy Ready', false],
                  ].map(([name, meta, ready]) => (
                    <div
                      key={name}
                      className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-[#151C2C]/80 px-4 py-3"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <CheckCircle2
                          className={`h-4 w-4 shrink-0 ${
                            ready ? 'text-emerald-400' : 'text-cyan-400/70'
                          }`}
                        />
                        <span className="text-slate-100 truncate">{name}</span>
                      </div>
                      <span className="text-[11px] text-slate-400 shrink-0 ml-3">{meta}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="mx-auto max-w-7xl px-4 pb-24 pt-6 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-violet-500/25 bg-gradient-to-br from-[#151C2C] via-[#121728] to-[#0D1A2B] p-8 sm:p-14 text-center shadow-glow">
            <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-64 w-96 rounded-full bg-violet-500/25 blur-[90px]" />
            <div className="relative max-w-2xl mx-auto">
              <Badge tone="cyan" className="mb-4">
                Start Exploring Now
              </Badge>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Step inside your AI-powered developer workspace
              </h2>
              <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed">
                Explore the interactive dashboard, code analyzer, AI assistant simulation, GitHub
                intelligence, and project planner with zero setup required.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3.5">
                <Link to="/dashboard">
                  <Button size="lg" className="w-full sm:w-auto px-8">
                    Launch Workspace
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
                <Link to="/login">
                  <Button variant="secondary" size="lg" className="w-full sm:w-auto px-8">
                    Sign in to Preview
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
