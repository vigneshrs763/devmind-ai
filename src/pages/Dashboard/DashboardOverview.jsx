import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  GitCommitHorizontal,
  Bot,
  Code2,
  RefreshCw,
  Lightbulb,
  Github,
} from 'lucide-react';
import { PageTransition } from '../../components/common/PageTransition';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { KpiCard } from '../../components/dashboard/KpiCard';
import { RepoCard } from '../../components/dashboard/RepoCard';
import { ContributionHeatmap } from '../../components/charts/ContributionHeatmap';
import { LanguageDonutChart } from '../../components/charts/LanguageDonutChart';
import { ActivityAreaChart } from '../../components/charts/ActivityAreaChart';
import { ProductivityBarChart } from '../../components/charts/ProductivityBarChart';
import {
  DEMO_KPI_STATS,
  WEEKLY_ACTIVITY_DATA,
  LANGUAGE_BREAKDOWN,
  DEMO_REPOSITORIES,
  AI_INSIGHTS_DEMO,
  generateContributionHeatmap,
} from '../../data/demoData';
import { API_ENDPOINTS, apiRequest } from '../../services/apiClient';
import { fetchGitHubIntelligence, fetchVerifiedGitHub } from '../../services/githubService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function DashboardOverview() {
  const navigate = useNavigate();
  const { user, isAuthenticated, backendStatus } = useAuth();
  const { showToast } = useToast();
  const [activityMetric, setActivityMetric] = useState('commits');
  const [syncing, setSyncing] = useState(false);
  const [liveSummary, setLiveSummary] = useState(null);
  const [ghData, setGhData] = useState(null);

  const useLiveDb = isAuthenticated && backendStatus.dbConnected;
  const targetGithubUser = (user?.githubUsername || '').trim();
  const isVerifiedOAuth = Boolean(isAuthenticated && user?.githubVerified);
  const fallbackHeatmap = useMemo(() => generateContributionHeatmap(24), []);

  useEffect(() => {
    let active = true;
    if (isVerifiedOAuth) {
      fetchVerifiedGitHub().then((res) => {
        if (active) setGhData(res);
      });
      return () => {
        active = false;
      };
    }
    if (!targetGithubUser) {
      setGhData(null);
      return undefined;
    }
    fetchGitHubIntelligence(targetGithubUser).then((res) => {
      if (active) setGhData(res);
    });
    return () => {
      active = false;
    };
  }, [user?.id, targetGithubUser, isVerifiedOAuth]);

  useEffect(() => {
    if (!useLiveDb) {
      setLiveSummary(null);
      return undefined;
    }
    let active = true;
    apiRequest(API_ENDPOINTS.workspace.summary)
      .then((res) => {
        if (active) setLiveSummary(res);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [useLiveDb, user?.id]);

  const isGhLive = ghData?.source === 'github-live-api' || ghData?.source === 'github-oauth-verified';
  const showDemoOnly = !isAuthenticated;

  const kpiStats = useMemo(() => {
    if (showDemoOnly) return DEMO_KPI_STATS;

    return [
      {
        id: 'repos',
        label: 'Total Repositories',
        value: isGhLive ? ghData.profile.publicRepos : 0,
        suffix: '',
        delta: isGhLive ? `@${ghData.profile.username} live` : 'Link GitHub to sync repos',
        trend: 'up',
        icon: 'FolderGit2',
        accent: 'purple',
      },
      {
        id: 'contributions',
        label: isGhLive ? 'Stars & Recent Commits' : 'GitHub Activity',
        value: isGhLive
          ? ghData.profile.totalStars + (ghData.profile.recentCommits || 0)
          : 0,
        suffix: '',
        delta: isGhLive
          ? `${ghData.profile.totalStars} stars • ${ghData.profile.recentCommits || 0} recent pushes`
          : 'Connect your GitHub profile',
        trend: 'up',
        icon: 'GitCommitHorizontal',
        accent: 'cyan',
      },
      {
        id: 'streak',
        label: 'Current Coding Streak',
        value: isGhLive ? ghData.profile.currentStreak : 0,
        suffix: ' days',
        delta: isGhLive ? 'From recent GitHub events' : 'No GitHub linked yet',
        trend: 'up',
        icon: 'Flame',
        accent: 'amber',
      },
      {
        id: 'score',
        label: 'Developer Score',
        value: liveSummary?.productivityScore ?? 52,
        suffix: '/100',
        delta: useLiveDb
          ? `${liveSummary?.counts?.tasksCompleted ?? 0}/${liveSummary?.counts?.tasksTotal ?? 0} tasks done`
          : 'Based on your workspace',
        trend: 'up',
        icon: 'Sparkles',
        accent: 'emerald',
      },
    ];
  }, [ghData, isGhLive, liveSummary, useLiveDb, showDemoOnly]);

  const weeklyChartData = isGhLive
    ? ghData.weeklyActivity
    : showDemoOnly
    ? WEEKLY_ACTIVITY_DATA
    : [];
  const languagesData = isGhLive
    ? ghData.languages
    : showDemoOnly
    ? LANGUAGE_BREAKDOWN
    : [];
  const reposData = isGhLive
    ? ghData.repositories.slice(0, 6)
    : showDemoOnly
    ? DEMO_REPOSITORIES.slice(0, 6)
    : [];
  const heatmapData = isGhLive
    ? ghData.heatmap
    : showDemoOnly
    ? fallbackHeatmap
    : [];

  const handleRefresh = async () => {
    setSyncing(true);
    const [ghRes] = await Promise.all([
      targetGithubUser ? fetchGitHubIntelligence(targetGithubUser, { refresh: true }) : Promise.resolve(null),
      useLiveDb
        ? apiRequest(API_ENDPOINTS.workspace.summary)
            .then((res) => setLiveSummary(res))
            .catch(() => {})
        : Promise.resolve(),
    ]);
    if (ghRes) setGhData(ghRes);
    setSyncing(false);
    showToast({
      title: ghRes?.source === 'github-live-api' ? `Synced @${targetGithubUser}` : 'Workspace refreshed',
      type: 'success',
    });
  };

  return (
    <PageTransition className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <Badge tone={useLiveDb ? 'emerald' : 'cyan'}>
              {useLiveDb ? 'MongoDB Connected' : 'Demo Workspace'}
            </Badge>
            <Badge tone={isGhLive ? 'emerald' : showDemoOnly ? 'cyan' : 'amber'}>
              {isGhLive
                ? `GitHub Live (@${ghData.profile.username})`
                : showDemoOnly
                ? 'Demo GitHub Preview'
                : 'GitHub Not Linked'}
            </Badge>
            {useLiveDb && (
              <span className="text-[11px] font-mono text-slate-500">
                DB: {backendStatus.database} • {liveSummary?.counts?.tasksTotal ?? 0} tasks
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Welcome back, {isAuthenticated ? user.name : 'Developer'}!
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {isAuthenticated
              ? isGhLive
                ? `Your personal workspace & live GitHub analytics for @${ghData.profile.username}.`
                : 'Connect your GitHub username to populate your repositories, languages, and activity.'
              : 'Explore the preview workspace, or sign up to connect your own MongoDB & GitHub profile.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!isGhLive && isAuthenticated && (
            <Button size="sm" onClick={() => navigate('/github')}>
              <Github className="h-3.5 w-3.5" />
              Connect GitHub
            </Button>
          )}
          <Button variant="secondary" size="sm" loading={syncing} onClick={handleRefresh}>
            <RefreshCw className="h-3.5 w-3.5" />
            Sync Data
          </Button>
          <Button variant={isGhLive || !isAuthenticated ? 'primary' : 'outline'} size="sm" onClick={() => navigate('/assistant')}>
            <Bot className="h-3.5 w-3.5" />
            Ask AI Assistant
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpiStats.map((stat) => (
          <KpiCard key={stat.id} stat={stat} />
        ))}
      </div>

      {/* A. GitHub Activity + B. Programming Languages */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <Card className="xl:col-span-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-white flex items-center gap-2">
                <GitCommitHorizontal className="h-4 w-4 text-[var(--accent-secondary)]" />
                GitHub Activity
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {isGhLive
                  ? `Public activity heatmap & weekday distribution for @${ghData.profile.username}`
                  : showDemoOnly
                  ? 'Demo 24-week contribution matrix'
                  : 'Connect your GitHub profile to view your own activity'}
              </p>
            </div>
            {weeklyChartData.length > 0 && (
              <div className="inline-flex rounded-xl border border-white/10 bg-[#0B0F1A] p-1 text-xs">
                {['commits', 'prs'].map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActivityMetric(key)}
                    className={`rounded-lg px-2.5 py-1 font-medium transition-colors ${
                      activityMetric === key
                        ? 'bg-[var(--accent-primary)]/25 text-white'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {key === 'commits' ? 'Commits' : 'Pull Requests'}
                  </button>
                ))}
              </div>
            )}
          </div>

          {weeklyChartData.length > 0 ? (
            <>
              <ActivityAreaChart
                data={weeklyChartData}
                dataKey={activityMetric}
                xKey="day"
                color={activityMetric === 'commits' ? '#8B5CF6' : '#06B6D4'}
                height={195}
              />
              <div className="pt-4 border-t border-white/[0.06]">
                <ContributionHeatmap matrix={heatmapData} />
              </div>
            </>
          ) : (
            <div className="flex flex-col items-center justify-center text-center py-12 space-y-3 rounded-xl border border-dashed border-white/10 bg-[#0B0F1A]/60">
              <Github className="h-8 w-8 text-slate-500" />
              <p className="text-sm font-medium text-white">No GitHub profile linked yet</p>
              <p className="text-xs text-slate-400 max-w-sm">
                Add your GitHub username so DevMind AI shows your real commit heatmap and repositories.
              </p>
              <Button size="sm" onClick={() => navigate('/github')}>
                <Github className="h-3.5 w-3.5" />
                Connect Your GitHub
              </Button>
            </div>
          )}
        </Card>

        <Card className="xl:col-span-5 flex flex-col justify-between gap-5">
          <div>
            <h2 className="text-base font-semibold text-white">Programming Languages</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {isGhLive
                ? `Primary languages across ${ghData.repositories.length} GitHub repos`
                : showDemoOnly
                ? 'Demo distribution'
                : 'Link GitHub to see your language breakdown'}
            </p>
          </div>
          {languagesData.length > 0 ? (
            <>
              <LanguageDonutChart data={languagesData} />
              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-white/[0.06] text-center">
                <div className="rounded-xl bg-[#0B0F1A]/80 p-2.5 border border-white/[0.05]">
                  <p className="text-[10px] text-slate-500">Top Lang</p>
                  <p className="text-xs font-semibold text-white mt-0.5 truncate">
                    {languagesData[0]?.name || '—'}
                  </p>
                </div>
                <div className="rounded-xl bg-[#0B0F1A]/80 p-2.5 border border-white/[0.05]">
                  <p className="text-[10px] text-slate-500">Total Stars</p>
                  <p className="text-xs font-semibold text-cyan-300 mt-0.5 font-mono">
                    {isGhLive ? ghData.profile.totalStars : 1023}
                  </p>
                </div>
                <div className="rounded-xl bg-[#0B0F1A]/80 p-2.5 border border-white/[0.05]">
                  <p className="text-[10px] text-slate-500">Followers</p>
                  <p className="text-xs font-semibold text-emerald-300 mt-0.5 font-mono">
                    {isGhLive ? ghData.profile.followers : 618}
                  </p>
                </div>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-10 text-xs text-slate-400">
              Connect your GitHub profile to calculate your real language percentages.
            </div>
          )}
        </Card>
      </div>

      {/* D. Developer Productivity + E. AI Insights */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <Card className="xl:col-span-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-white">Developer Productivity</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Activity estimate vs completed focus blocks
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => navigate('/productivity')}>
              Details
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
          {weeklyChartData.length > 0 ? (
            <ProductivityBarChart data={weeklyChartData} height={235} />
          ) : (
            <div className="h-[235px] flex flex-col items-center justify-center text-center rounded-xl border border-dashed border-white/10 bg-[#0B0F1A]/50 px-4">
              <p className="text-sm font-medium text-white">
                {liveSummary
                  ? `${liveSummary.counts.tasksCompleted}/${liveSummary.counts.tasksTotal} MongoDB tasks completed`
                  : 'Open Productivity to track your tasks & goals'}
              </p>
              <Button variant="secondary" size="sm" className="mt-3" onClick={() => navigate('/productivity')}>
                Manage Tasks &amp; Goals
              </Button>
            </div>
          )}
        </Card>

        <Card className="xl:col-span-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-white flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[var(--accent-primary)]" />
                AI Insights
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Personalized workspace highlights
              </p>
            </div>
            <Button variant="ghost" size="sm" onClick={() => navigate('/reports')}>
              Digest
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>

          <div className="space-y-3">
            {AI_INSIGHTS_DEMO.map((insight) => (
              <div
                key={insight.id}
                className="rounded-xl border border-white/[0.07] bg-[#0C111E]/90 p-4 hover:border-[var(--accent-primary)]/35 transition-colors"
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-cyan-300">
                    <Lightbulb className="h-3.5 w-3.5" />
                    {insight.tag}
                  </span>
                  <span className="text-[11px] font-mono text-emerald-400">{insight.metric}</span>
                </div>
                <p className="text-sm font-medium text-white leading-snug">{insight.title}</p>
                <p className="mt-1 text-xs text-slate-400 leading-relaxed">{insight.description}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* C. Repository Overview */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-white">
              {isGhLive ? `Your Repositories (@${ghData.profile.username})` : 'Repository Overview'}
            </h2>
            <p className="text-xs text-slate-400">
              {isGhLive
                ? 'Live from GitHub REST API — click any repo to open on GitHub'
                : showDemoOnly
                ? 'Preview repositories'
                : 'Connect your GitHub account to display your repositories here'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={() => navigate('/code-analyzer')}>
              <Code2 className="h-3.5 w-3.5" />
              Analyze Code
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigate('/github')}>
              {isGhLive ? 'View All on GitHub Intel' : 'Connect GitHub'}
            </Button>
          </div>
        </div>

        {reposData.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {reposData.map((repo) => (
              <RepoCard key={repo.id} repo={repo} />
            ))}
          </div>
        ) : (
          <Card className="text-center py-10 space-y-3">
            <p className="text-sm text-slate-300">No GitHub repositories linked to {user?.email} yet.</p>
            <Button size="sm" onClick={() => navigate('/github')}>
              <Github className="h-3.5 w-3.5" />
              Connect Your GitHub Profile
            </Button>
          </Card>
        )}
      </section>
    </PageTransition>
  );
}
