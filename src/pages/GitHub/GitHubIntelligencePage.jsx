import React, { useEffect, useState } from 'react';
import {
  Github,
  Users,
  FolderGit2,
  Star,
  GitFork,
  GitPullRequest,
  CheckCircle2,
  MapPin,
  Building2,
  ExternalLink,
  Search,
} from 'lucide-react';
import { PageTransition } from '../../components/common/PageTransition';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Skeleton } from '../../components/common/Skeleton';
import { RepoCard } from '../../components/dashboard/RepoCard';
import { ContributionHeatmap } from '../../components/charts/ContributionHeatmap';
import { LanguageDonutChart } from '../../components/charts/LanguageDonutChart';
import { ActivityAreaChart } from '../../components/charts/ActivityAreaChart';
import { fetchGitHubIntelligence, getGitHubOAuthUrl } from '../../services/githubService';
import { useToast } from '../../context/ToastContext';

export default function GitHubIntelligencePage() {
  const { showToast } = useToast();
  const [data, setData] = useState(null);
  const [filter, setFilter] = useState('');
  const [langFilter, setLangFilter] = useState('All');

  useEffect(() => {
    let active = true;
    fetchGitHubIntelligence().then((res) => {
      if (active) setData(res);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleConnectGitHub = () => {
    showToast({
      title: 'GitHub OAuth Integration Ready',
      description: `Backend endpoint target: ${getGitHubOAuthUrl()}. Enable VITE_ENABLE_LIVE_API after deploying Express.`,
      type: 'info',
      duration: 4600,
    });
  };

  if (!data) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-24 w-full" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
        <Skeleton className="h-72 w-full" />
      </div>
    );
  }

  const { profile, repositories, languages, monthlyCommits, heatmap } = data;
  const languageOptions = ['All', ...new Set(repositories.map((r) => r.language))];

  const filteredRepos = repositories.filter((repo) => {
    const matchesText =
      repo.name.toLowerCase().includes(filter.toLowerCase()) ||
      repo.description.toLowerCase().includes(filter.toLowerCase());
    const matchesLang = langFilter === 'All' || repo.language === langFilter;
    return matchesText && matchesLang;
  });

  return (
    <PageTransition className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <h1 className="text-2xl font-bold tracking-tight text-white">GitHub Intelligence</h1>
            <Badge tone="cyan">Demo Snapshot</Badge>
          </div>
          <p className="text-sm text-slate-400">
            Repository telemetry, contribution cadence, and language mastery prepared for GitHub REST API.
          </p>
        </div>

        <Button onClick={handleConnectGitHub}>
          <Github className="h-4 w-4" />
          Connect GitHub
        </Button>
      </div>

      {/* Profile Overview Card */}
      <Card className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl accent-gradient-bg text-xl font-bold text-white shadow-glow shrink-0">
              AM
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-lg font-bold text-white">{profile.displayName}</h2>
                <span className="text-xs font-mono text-cyan-300">@{profile.username}</span>
                <Badge tone="slate">Not OAuth Verified</Badge>
              </div>
              <p className="mt-1 text-sm text-slate-400 max-w-xl">{profile.bio}</p>
              <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-slate-500" />
                  {profile.location}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Building2 className="h-3.5 w-3.5 text-slate-500" />
                  {profile.company}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
            {[
              { label: 'Total Repos', value: profile.totalRepos, icon: FolderGit2 },
              { label: 'Public Repos', value: profile.publicRepos, icon: ExternalLink },
              { label: 'Followers', value: profile.followers, icon: Users },
              { label: 'Following', value: profile.following, icon: Users },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="rounded-xl border border-white/[0.07] bg-[#0B0F1A]/80 px-4 py-3 text-center min-w-[96px]"
                >
                  <Icon className="h-3.5 w-3.5 text-[var(--accent-secondary)] mx-auto mb-1" />
                  <p className="text-lg font-bold text-white font-mono">{item.value}</p>
                  <p className="text-[10px] text-slate-500">{item.label}</p>
                </div>
              );
            })}
          </div>
        </div>
      </Card>

      {/* Secondary Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Stars', value: profile.totalStars.toLocaleString(), icon: Star, color: 'text-amber-400' },
          { label: 'Total Forks', value: profile.totalForks, icon: GitFork, color: 'text-cyan-400' },
          { label: 'PRs Merged', value: profile.pullRequestsMerged, icon: GitPullRequest, color: 'text-violet-400' },
          { label: 'Reviews Completed', value: profile.codeReviewsCompleted, icon: CheckCircle2, color: 'text-emerald-400' },
        ].map((metric) => {
          const Icon = metric.icon;
          return (
            <Card key={metric.label} hover className="flex items-center gap-3.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/[0.05] border border-white/10">
                <Icon className={`h-4.5 w-4.5 ${metric.color}`} />
              </div>
              <div>
                <p className="text-xl font-bold text-white font-mono">{metric.value}</p>
                <p className="text-xs text-slate-400">{metric.label}</p>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Heatmap + Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <Card className="xl:col-span-7 space-y-5">
          <div>
            <h3 className="text-base font-semibold text-white">Commit Activity (6 Months)</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Monthly commit volume trend across demo repositories
            </p>
          </div>
          <ActivityAreaChart data={monthlyCommits} dataKey="commits" xKey="month" color="#06B6D4" height={220} />
          <div className="pt-4 border-t border-white/[0.06]">
            <h4 className="text-xs font-semibold text-slate-300 mb-3">Contribution Heatmap</h4>
            <ContributionHeatmap matrix={heatmap} />
          </div>
        </Card>

        <Card className="xl:col-span-5 flex flex-col justify-between gap-5">
          <div>
            <h3 className="text-base font-semibold text-white">Most-Used Languages</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Calculated from demo repository byte distribution
            </p>
          </div>
          <LanguageDonutChart data={languages} />
          <div className="rounded-xl border border-violet-500/20 bg-violet-500/[0.06] p-3.5 text-xs text-slate-300 leading-relaxed">
            <strong className="text-white">OAuth Contract Ready:</strong> Server route proxies{' '}
            <code className="font-mono text-cyan-300">/api/github/*</code> so tokens never touch
            browser storage.
          </div>
        </Card>
      </div>

      {/* Repository Performance */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-white">Repository Performance</h3>
            <p className="text-xs text-slate-400">Filter by name or programming language</p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
              <input
                type="text"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="Search repos..."
                className="h-9 rounded-xl border border-white/10 bg-[#101522] pl-8 pr-3 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-primary)]"
              />
            </div>
            <div className="flex gap-1.5 overflow-x-auto">
              {languageOptions.map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => setLangFilter(lang)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    langFilter === lang
                      ? 'bg-[var(--accent-primary)]/20 text-white border border-[var(--accent-primary)]/35'
                      : 'bg-[#101522] text-slate-400 border border-white/[0.08] hover:text-white'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredRepos.map((repo) => (
            <RepoCard
              key={repo.id}
              repo={repo}
              onInspect={(r) =>
                showToast({
                  title: `${r.name} • Health ${r.health}/100`,
                  description: `${r.weeklyCommits} simulated commits this week (${r.stars} stars, ${r.forks} forks).`,
                  type: 'info',
                })
              }
            />
          ))}
        </div>
        {filteredRepos.length === 0 && (
          <Card className="text-center py-10 text-sm text-slate-400">
            No repositories match your current filter.
          </Card>
        )}
      </section>
    </PageTransition>
  );
}
