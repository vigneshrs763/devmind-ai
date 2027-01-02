import React, { useCallback, useEffect, useState } from 'react';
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
  RefreshCw,
  Activity,
  Unlink,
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
import {
  disconnectGitHubAccount,
  fetchGitHubIntelligence,
  fetchVerifiedGitHub,
  startGitHubOAuth,
} from '../../services/githubService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getInitials } from '../../utils/cn';

export default function GitHubIntelligencePage() {
  const { user, isAuthenticated, backendStatus, updateProfile, refreshSession } = useAuth();
  const { showToast } = useToast();

  const savedUsername = user?.githubUsername || '';
  const isVerifiedOAuth = Boolean(isAuthenticated && user?.githubVerified);
  const [usernameInput, setUsernameInput] = useState(savedUsername);
  const [activeUsername, setActiveUsername] = useState(savedUsername);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('');
  const [langFilter, setLangFilter] = useState('All');

  // Keep synced when a different user logs in/out
  useEffect(() => {
    setUsernameInput(savedUsername);
    setActiveUsername(savedUsername);
    setLangFilter('All');
    setFilter('');
  }, [user?.id, savedUsername]);

  const loadGitHub = useCallback(
    async (targetUser, refresh = false) => {
      if (isVerifiedOAuth) {
        if (refresh) setRefreshing(true);
        else setLoading(true);
        const res = await fetchVerifiedGitHub({ refresh });
        setData(res);
        setLoading(false);
        setRefreshing(false);
        if (res.source === 'error' && res.error) {
          showToast({ title: 'Could not refresh GitHub OAuth data', description: res.error, type: 'error' });
        }
        return res;
      }
      if (!targetUser) {
        setData(null);
        setLoading(false);
        setRefreshing(false);
        return null;
      }
      if (refresh) setRefreshing(true);
      else setLoading(true);
      const res = await fetchGitHubIntelligence(targetUser, { refresh });
      setData(res);
      setLoading(false);
      setRefreshing(false);
      if (res.source === 'error' && res.error) {
        showToast({
          title: `Could not load @${targetUser}`,
          description: res.error,
          type: 'error',
        });
      }
      return res;
    },
    [showToast, isVerifiedOAuth]
  );

  const handleOAuthConnect = () => {
    if (!backendStatus.githubOAuthConfigured) {
      showToast({
        title: 'GitHub OAuth Not Configured Yet',
        description: 'Add GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET in Render Environment Variables to enable verified OAuth linking.',
        type: 'info',
        duration: 4500,
      });
      return;
    }
    startGitHubOAuth({ link: isAuthenticated });
  };

  useEffect(() => {
    loadGitHub(activeUsername, false);
  }, [activeUsername, loadGitHub]);

  const handleSyncUsername = async (e) => {
    e.preventDefault();
    const clean = usernameInput.trim().replace(/^@/, '');
    if (!clean) {
      showToast({ title: 'Enter a GitHub username first', type: 'error' });
      return;
    }
    if (!/^[a-zA-Z0-9-]+$/.test(clean)) {
      showToast({ title: 'GitHub username can only contain letters, numbers, and hyphens', type: 'error' });
      return;
    }
    setActiveUsername(clean);
    setLangFilter('All');
    const res = await loadGitHub(clean, true);
    if (res?.source === 'github-live-api') {
      if (isAuthenticated && backendStatus.dbConnected) {
        await updateProfile({ githubUsername: clean }).catch(() => {});
      }
      showToast({
        title: `Linked @${clean}`,
        description: isAuthenticated
          ? `${res.profile.publicRepos} public repositories synced & saved to your account.`
          : `${res.profile.publicRepos} public repositories loaded.`,
        type: 'success',
      });
    }
  };

  const handleDisconnect = async () => {
    if (isAuthenticated && backendStatus.dbConnected) {
      await disconnectGitHubAccount().catch(() => updateProfile({ githubUsername: '' }));
      await refreshSession();
    }
    setUsernameInput('');
    setActiveUsername('');
    setData(null);
    showToast({ title: 'GitHub profile disconnected', type: 'info' });
  };

  if (loading && !data) {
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

  // Empty state: user has NOT connected their own GitHub username yet
  if (!activeUsername || !data || !data.profile) {
    return (
      <PageTransition className="space-y-6">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <h1 className="text-2xl font-bold tracking-tight text-white">GitHub Intelligence</h1>
            <Badge tone="amber">Not Connected</Badge>
          </div>
          <p className="text-sm text-slate-400">
            Connect your own GitHub username to pull your live repositories, stars, languages, and activity.
          </p>
        </div>

        <Card className="max-w-xl mx-auto text-center py-12 px-6 sm:px-10 space-y-5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl accent-gradient-bg shadow-glow">
            <Github className="h-7 w-7 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Connect Your GitHub Profile</h2>
            <p className="mt-2 text-sm text-slate-400 leading-relaxed">
              Enter your GitHub username below. Once synced, it saves to{' '}
              <span className="text-white font-medium">{isAuthenticated ? user.email : 'your workspace'}</span>{' '}
              so your dashboard always shows <strong>your</strong> repositories.
            </p>
          </div>

            <Button className="w-full max-w-md mx-auto h-11" onClick={handleOAuthConnect}>
              <Github className="h-4 w-4" />
              Verify &amp; Connect with GitHub OAuth
            </Button>
            <p className="text-[11px] text-slate-500">
              Recommended — verifies account ownership and includes your private repositories.
            </p>
            <div className="my-2 flex items-center gap-3 max-w-md mx-auto text-[10px] uppercase tracking-wider text-slate-500">
              <span className="h-px flex-1 bg-white/[0.08]" />
              or link public username only
              <span className="h-px flex-1 bg-white/[0.08]" />
            </div>

          <form onSubmit={handleSyncUsername} className="flex flex-col sm:flex-row gap-2.5 max-w-md mx-auto">
            <div className="relative flex-1">
              <Github className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <input
                type="text"
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                placeholder="Enter your GitHub username"
                className="w-full h-11 rounded-xl border border-white/10 bg-[#0B0F1A] pl-10 pr-3 text-sm font-mono text-white placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-primary)] focus:ring-2 focus:ring-[var(--accent-primary)]/20"
              />
            </div>
            <Button type="submit" loading={refreshing} className="h-11 px-5">
              <RefreshCw className="h-4 w-4" />
              Connect
            </Button>
          </form>

          {data?.error && (
            <p className="text-xs text-rose-400">{data.error}</p>
          )}
        </Card>
      </PageTransition>
    );
  }

  const {
    profile,
    repositories = [],
    languages = [],
    monthlyCommits = [],
    monthlyReposUpdated,
    heatmap = [],
    recentEvents = [],
    source,
    syncedAt,
  } = data;

  const isLive = source === 'github-live-api' || source === 'github-oauth-verified';
  const isOAuthSource = source === 'github-oauth-verified';
  const chartData = monthlyReposUpdated || monthlyCommits;
  const chartTitle = monthlyReposUpdated
    ? 'Repositories Updated (Last 6 Months)'
    : 'Recent Commit Activity (Last 6 Months)';

  const languageOptions = ['All', ...new Set(repositories.map((r) => r.language).filter(Boolean))].slice(0, 7);

  const filteredRepos = repositories.filter((repo) => {
    const matchesText =
      repo.name.toLowerCase().includes(filter.toLowerCase()) ||
      (repo.description || '').toLowerCase().includes(filter.toLowerCase());
    const matchesLang = langFilter === 'All' || repo.language === langFilter;
    return matchesText && matchesLang;
  });

  return (
    <PageTransition className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <h1 className="text-2xl font-bold tracking-tight text-white">GitHub Intelligence</h1>
            <Badge tone={isOAuthSource ? 'emerald' : isLive ? 'cyan' : 'amber'}>
              {isOAuthSource
                ? `OAuth Verified • @${profile.username}`
                : isLive
                ? `Public • @${profile.username}`
                : 'Preview'}
            </Badge>
            {syncedAt && (
              <span className="text-[11px] font-mono text-slate-500">
                Synced {new Date(syncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
            )}
          </div>
          <p className="text-sm text-slate-400">
            Live public repositories, stars, forks, language breakdown, and activity for @{profile.username}.
          </p>
        </div>

        <form onSubmit={handleSyncUsername} className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Github className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={usernameInput}
              onChange={(e) => setUsernameInput(e.target.value)}
              placeholder="GitHub username"
              className="h-9 w-44 rounded-xl border border-white/10 bg-[#101522] pl-9 pr-3 text-xs font-mono text-white placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-primary)]"
            />
          </div>
          <Button type="submit" size="sm" loading={refreshing}>
            <RefreshCw className="h-3.5 w-3.5" />
            Sync
          </Button>
          <Button variant="ghost" size="sm" onClick={handleDisconnect} title="Disconnect GitHub">
            <Unlink className="h-3.5 w-3.5" />
          </Button>
        </form>
      </div>

      {/* Profile Overview Card */}
      <Card className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            {profile.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={profile.displayName}
                className="h-16 w-16 rounded-2xl border border-white/15 shadow-glow object-cover shrink-0"
              />
            ) : (
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl accent-gradient-bg text-xl font-bold text-white shadow-glow shrink-0">
                {getInitials(profile.displayName)}
              </div>
            )}
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h2 className="text-lg font-bold text-white">{profile.displayName}</h2>
                {profile.htmlUrl ? (
                  <a
                    href={profile.htmlUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-mono text-cyan-300 hover:underline"
                  >
                    @{profile.username}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : (
                  <span className="text-xs font-mono text-cyan-300">@{profile.username}</span>
                )}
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
          { label: 'Recent PR Events', value: profile.pullRequestsMerged, icon: GitPullRequest, color: 'text-violet-400' },
          { label: 'Recent Push Commits', value: profile.recentCommits ?? profile.codeReviewsCompleted, icon: CheckCircle2, color: 'text-emerald-400' },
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

      {/* Heatmap + Languages */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <Card className="xl:col-span-7 space-y-5">
          <div>
            <h3 className="text-base font-semibold text-white">{chartTitle}</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Computed directly from GitHub public data for @{profile.username}
            </p>
          </div>
          <ActivityAreaChart data={chartData} dataKey="commits" xKey="month" color="#06B6D4" height={220} />
          <div className="pt-4 border-t border-white/[0.06]">
            <h4 className="text-xs font-semibold text-slate-300 mb-3">
              Public Activity Heatmap (Last 26 Weeks)
            </h4>
            <ContributionHeatmap matrix={heatmap} />
          </div>
        </Card>

        <Card className="xl:col-span-5 flex flex-col justify-between gap-5">
          <div>
            <h3 className="text-base font-semibold text-white">Most-Used Languages</h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Share of primary languages across {repositories.length} repositories
            </p>
          </div>
          <LanguageDonutChart data={languages} />
          {recentEvents.length > 0 && (
            <div className="pt-3 border-t border-white/[0.06] space-y-2">
              <p className="text-xs font-semibold text-white flex items-center gap-1.5">
                <Activity className="h-3.5 w-3.5 text-cyan-400" />
                Recent Public Events
              </p>
              <div className="space-y-1.5 max-h-40 overflow-y-auto scrollbar-thin pr-1">
                {recentEvents.slice(0, 5).map((evt) => (
                  <div
                    key={evt.id}
                    className="flex items-center justify-between gap-2 text-[11px] rounded-lg bg-[#0B0F1A]/80 px-2.5 py-1.5 border border-white/[0.05]"
                  >
                    <span className="truncate text-slate-300">
                      <span className="text-cyan-300 font-mono">{evt.repo.split('/')[1] || evt.repo}</span>{' '}
                      — {evt.message}
                    </span>
                    <span className="text-slate-500 shrink-0">{evt.time}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Repository Performance */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-white">
              Repositories ({filteredRepos.length})
            </h3>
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
            <RepoCard key={repo.id} repo={repo} />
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
