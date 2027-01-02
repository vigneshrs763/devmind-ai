import React, { useState } from 'react';
import {
  User,
  Github,
  Bell,
  Palette,
  Shield,
  Save,
  CheckCircle2,
  KeyRound,
  AlertCircle,
} from 'lucide-react';
import { PageTransition } from '../../components/common/PageTransition';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { useAuth } from '../../context/AuthContext';
import { useTheme, ACCENT_THEMES } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import { disconnectGitHubAccount, getGitHubOAuthUrl, startGitHubOAuth } from '../../services/githubService';
import { cn } from '../../utils/cn';

const TABS = [
  { id: 'profile', label: 'Personal Profile', icon: User },
  { id: 'account', label: 'Account Settings', icon: KeyRound },
  { id: 'github', label: 'GitHub Connection', icon: Github },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'security', label: 'Security', icon: Shield },
];

export default function SettingsPage() {
  const { user, isAuthenticated, backendStatus, updateProfile, refreshSession } = useAuth();
  const { accent, setAccent, ambientGlow, setAmbientGlow } = useTheme();
  const { showToast } = useToast();

  const [tab, setTab] = useState('profile');
  const [form, setForm] = useState({
    name: user.name || '',
    role: user.role || '',
    email: user.email || '',
    location: user.location || '',
    bio: user.bio || '',
    githubUsername: user.githubUsername || '',
  });

  const [prefs, setPrefs] = useState({
    weeklyDigest: true,
    codeAlerts: true,
    streakReminders: true,
    releaseNotes: false,
  });

  const [twoFactorPreview, setTwoFactorPreview] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      const result = await updateProfile(form);
      showToast({
        title: result?.savedToDb ? 'Profile saved to MongoDB' : 'Profile saved locally',
        description: result?.savedToDb
          ? 'Updated in your authenticated database record.'
          : 'Sign in with MongoDB connected to persist across devices.',
        type: 'success',
      });
    } catch (err) {
      showToast({ title: 'Failed to save profile', description: err.message, type: 'error' });
    }
  };

  return (
    <PageTransition className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <h1 className="text-2xl font-bold tracking-tight text-white">Settings</h1>
          <Badge tone={isAuthenticated && backendStatus.dbConnected ? 'emerald' : 'slate'}>
            {isAuthenticated && backendStatus.dbConnected ? 'MongoDB Synced' : 'Local Preview State'}
          </Badge>
        </div>
        <p className="text-sm text-slate-400">
          Manage profile preferences, workspace theme accents, notification rules, and integration placeholders.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Settings Tabs */}
        <aside className="lg:col-span-3 glass-card rounded-2xl p-2.5 h-fit space-y-1">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={cn(
                'flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors text-left',
                tab === id
                  ? 'bg-[var(--accent-primary)]/15 text-white border border-[var(--accent-primary)]/30'
                  : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-200 border border-transparent'
              )}
            >
              <Icon className="h-4 w-4 shrink-0 text-[var(--accent-secondary)]" />
              <span className="truncate">{label}</span>
            </button>
          ))}
        </aside>

        {/* Active Panel */}
        <div className="lg:col-span-9">
          {tab === 'profile' && (
            <Card>
              <h2 className="text-base font-semibold text-white mb-4">Personal Profile</h2>
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">Full name</label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full h-10 rounded-xl border border-white/10 bg-[#0B0F1A] px-3 text-sm text-white focus:outline-none focus:border-[var(--accent-primary)]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">Role</label>
                    <input
                      type="text"
                      value={form.role}
                      onChange={(e) => setForm({ ...form, role: e.target.value })}
                      className="w-full h-10 rounded-xl border border-white/10 bg-[#0B0F1A] px-3 text-sm text-white focus:outline-none focus:border-[var(--accent-primary)]"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">Email</label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full h-10 rounded-xl border border-white/10 bg-[#0B0F1A] px-3 text-sm text-white focus:outline-none focus:border-[var(--accent-primary)]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1.5">Location</label>
                    <input
                      type="text"
                      value={form.location}
                      onChange={(e) => setForm({ ...form, location: e.target.value })}
                      className="w-full h-10 rounded-xl border border-white/10 bg-[#0B0F1A] px-3 text-sm text-white focus:outline-none focus:border-[var(--accent-primary)]"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">Bio</label>
                  <textarea
                    rows={3}
                    value={form.bio}
                    onChange={(e) => setForm({ ...form, bio: e.target.value })}
                    className="w-full rounded-xl border border-white/10 bg-[#0B0F1A] p-3 text-sm text-white focus:outline-none focus:border-[var(--accent-primary)] resize-none"
                  />
                </div>
                <div className="flex justify-end">
                  <Button type="submit">
                    <Save className="h-4 w-4" />
                    Save Changes
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {tab === 'account' && (
            <Card className="space-y-5">
              <div>
                <h2 className="text-base font-semibold text-white">Account Settings</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Configure workspace defaults and backend API target contract
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-[#0B0F1A] p-4 space-y-2 text-xs font-mono">
                <p className="text-slate-400">Backend Health</p>
                <p className={backendStatus.reachable ? 'text-emerald-300' : 'text-amber-300'}>
                  API Server: {backendStatus.reachable ? 'Online (/api)' : 'Offline — run npm run server:dev'}
                </p>
                <p className={backendStatus.dbConnected ? 'text-emerald-300' : 'text-amber-300'}>
                  MongoDB: {backendStatus.dbConnected ? `Connected (${backendStatus.database})` : `${backendStatus.dbState} — add MONGODB_URI to server/.env`}
                </p>
                <p className={backendStatus.geminiConfigured ? 'text-emerald-300' : 'text-slate-400'}>
                  AI Provider: {backendStatus.geminiConfigured ? `${backendStatus.aiProvider?.toUpperCase()} (${backendStatus.aiModel || 'live'})` : 'Not set (simulation mode)'}
                </p>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-rose-500/25 bg-rose-500/[0.05] p-4">
                <div>
                  <p className="text-sm font-medium text-rose-200">Reset local demo preferences</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Clears browser-saved profile overrides and restores defaults.
                  </p>
                </div>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => {
                    localStorage.removeItem('devmind_demo_profile');
                    showToast({ title: 'Demo preferences reset on next reload', type: 'info' });
                  }}
                >
                  Reset
                </Button>
              </div>
            </Card>
          )}

          {tab === 'github' && (
            <Card className="space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold text-white">GitHub Connection</h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Link your own GitHub username so Dashboard and GitHub Intelligence show your repositories
                  </p>
                </div>
                <Badge tone={user?.githubVerified ? 'emerald' : user?.githubUsername ? 'cyan' : 'amber'}>
                  {user?.githubVerified
                    ? `OAuth Verified • @${user.githubUsername}`
                    : user?.githubUsername
                    ? `Public • @${user.githubUsername}`
                    : 'Not Linked'}
                </Badge>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  onClick={() => {
                    if (!backendStatus.githubOAuthConfigured) {
                      showToast({
                        title: 'GitHub OAuth Not Configured Yet',
                        description: 'Add GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET in Render Environment Variables.',
                        type: 'info',
                      });
                      return;
                    }
                    startGitHubOAuth({ link: isAuthenticated });
                  }}
                >
                  <Github className="h-4 w-4" />
                  {user?.githubVerified ? 'Reconnect with GitHub OAuth' : 'Verify & Connect with GitHub OAuth'}
                </Button>
                {user?.githubUsername && (
                  <Button
                    variant="ghost"
                    onClick={async () => {
                      await disconnectGitHubAccount().catch(() => updateProfile({ githubUsername: '' }));
                      await refreshSession();
                      setForm((prev) => ({ ...prev, githubUsername: '' }));
                      showToast({ title: 'GitHub profile unlinked', type: 'info' });
                    }}
                  >
                    Disconnect
                  </Button>
                )}
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const clean = form.githubUsername.trim().replace(/^@/, '');
                  if (clean && !/^[a-zA-Z0-9-]+$/.test(clean)) {
                    showToast({ title: 'Invalid GitHub username format', type: 'error' });
                    return;
                  }
                  try {
                    const result = await updateProfile({ githubUsername: clean });
                    setForm((prev) => ({ ...prev, githubUsername: clean }));
                    showToast({
                      title: clean ? `Linked @${clean}` : 'GitHub profile unlinked',
                      description: result?.savedToDb
                        ? 'Saved to your MongoDB account.'
                        : 'Updated in local session.',
                      type: 'success',
                    });
                  } catch (err) {
                    showToast({ title: 'Failed to update GitHub username', description: err.message, type: 'error' });
                  }
                }}
                className="space-y-3"
              >
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Your GitHub Username
                  </label>
                  <input
                    type="text"
                    value={form.githubUsername}
                    onChange={(e) => setForm({ ...form, githubUsername: e.target.value })}
                    placeholder="e.g., octocat"
                    className="w-full h-10 rounded-xl border border-white/10 bg-[#0B0F1A] px-3 text-sm font-mono text-white placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-primary)]"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button type="submit">
                    <Github className="h-4 w-4" />
                    Save GitHub Profile
                  </Button>
                  {user?.githubUsername && (
                    <Button
                      variant="ghost"
                      onClick={async () => {
                        await updateProfile({ githubUsername: '' });
                        setForm((prev) => ({ ...prev, githubUsername: '' }));
                        showToast({ title: 'GitHub profile unlinked', type: 'info' });
                      }}
                    >
                      Disconnect
                    </Button>
                  )}
                </div>
              </form>

              <div className="rounded-xl border border-white/[0.08] bg-[#0B0F1A] p-4 flex items-start gap-3">
                <Github className="h-5 w-5 text-slate-300 mt-0.5 shrink-0" />
                <div className="space-y-1 text-xs">
                  <p className="text-white font-medium">Future OAuth Entry Route</p>
                  <p className="font-mono text-cyan-300 break-all">{getGitHubOAuthUrl()}</p>
                  <p className="text-slate-400 leading-relaxed pt-1">
                    Public profile, repositories, languages, and events sync automatically once you save your username. OAuth credentials remain server-side only.
                  </p>
                </div>
              </div>
            </Card>
          )}

          {tab === 'notifications' && (
            <Card className="space-y-4">
              <div>
                <h2 className="text-base font-semibold text-white">Notification Preferences</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Control alerts delivered across your workspace
                </p>
              </div>
              <div className="divide-y divide-white/[0.06]">
                {[
                  ['weeklyDigest', 'Weekly engineering digest', 'Receive summarized commit & focus metrics every Monday.'],
                  ['codeAlerts', 'Security & quality advisories', 'Surface high-priority warnings from Code Analyzer scans.'],
                  ['streakReminders', 'Coding streak nudges', 'Gentle reminder if today has no logged commits yet.'],
                  ['releaseNotes', 'Platform updates', 'Product changelog highlights and upcoming integrations.'],
                ].map(([key, title, desc]) => (
                  <div key={key} className="flex items-center justify-between gap-4 py-3.5">
                    <div>
                      <p className="text-sm font-medium text-white">{title}</p>
                      <p className="text-xs text-slate-400">{desc}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setPrefs((prev) => ({ ...prev, [key]: !prev[key] }));
                        showToast({ title: 'Notification preference updated', type: 'success', duration: 1500 });
                      }}
                      className={cn(
                        'relative h-6 w-11 rounded-full transition-colors shrink-0',
                        prefs[key] ? 'bg-[var(--accent-primary)]' : 'bg-white/15'
                      )}
                      aria-label={`Toggle ${title}`}
                    >
                      <span
                        className={cn(
                          'absolute top-1 h-4 w-4 rounded-full bg-white transition-transform',
                          prefs[key] ? 'left-6' : 'left-1'
                        )}
                      />
                    </button>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {tab === 'appearance' && (
            <Card className="space-y-5">
              <div>
                <h2 className="text-base font-semibold text-white">Appearance</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Tune the dark-mode accent palette and ambient glow intensity
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {ACCENT_THEMES.map((theme) => (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => {
                      setAccent(theme.id);
                      showToast({ title: `Switched to ${theme.name}`, type: 'success', duration: 1800 });
                    }}
                    className={cn(
                      'rounded-2xl border p-4 text-left transition-all',
                      accent === theme.id
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/10'
                        : 'border-white/10 bg-[#0B0F1A] hover:border-white/25'
                    )}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span
                        className="h-6 w-12 rounded-full"
                        style={{
                          background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`,
                        }}
                      />
                      {accent === theme.id && <CheckCircle2 className="h-4 w-4 text-white" />}
                    </div>
                    <p className="text-sm font-medium text-white">{theme.name}</p>
                    <p className="text-[11px] font-mono text-slate-500 mt-0.5">
                      {theme.primary}
                    </p>
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#0B0F1A] p-4">
                <div>
                  <p className="text-sm font-medium text-white">Ambient Gradient Glow</p>
                  <p className="text-xs text-slate-400">Soft purple and cyan background lighting across views</p>
                </div>
                <button
                  type="button"
                  onClick={() => setAmbientGlow((prev) => !prev)}
                  className={cn(
                    'relative h-6 w-11 rounded-full transition-colors shrink-0',
                    ambientGlow ? 'bg-[var(--accent-primary)]' : 'bg-white/15'
                  )}
                  aria-label="Toggle ambient glow"
                >
                  <span
                    className={cn(
                      'absolute top-1 h-4 w-4 rounded-full bg-white transition-transform',
                      ambientGlow ? 'left-6' : 'left-1'
                    )}
                  />
                </button>
              </div>
            </Card>
          )}

          {tab === 'security' && (
            <Card className="space-y-5">
              <div>
                <h2 className="text-base font-semibold text-white">Security</h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Security posture and future authentication controls
                </p>
              </div>

              <div className="rounded-xl border border-cyan-500/20 bg-cyan-500/[0.06] p-4 flex items-start gap-3 text-xs text-cyan-200/90">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-cyan-300" />
                <span>
                  No API keys, passwords, or OAuth secrets are stored in this frontend bundle. All sensitive operations belong on the backend Express server.
                </span>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#0B0F1A] p-4">
                <div>
                  <p className="text-sm font-medium text-white">Two-Factor Authentication (Preview)</p>
                  <p className="text-xs text-slate-400">
                    Toggle UI state to preview MFA configuration once backend auth is live
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setTwoFactorPreview((prev) => !prev);
                    showToast({ title: '2FA preview state toggled', type: 'info', duration: 1800 });
                  }}
                  className={cn(
                    'relative h-6 w-11 rounded-full transition-colors shrink-0',
                    twoFactorPreview ? 'bg-emerald-500' : 'bg-white/15'
                  )}
                  aria-label="Toggle 2FA preview"
                >
                  <span
                    className={cn(
                      'absolute top-1 h-4 w-4 rounded-full bg-white transition-transform',
                      twoFactorPreview ? 'left-6' : 'left-1'
                    )}
                  />
                </button>
              </div>
            </Card>
          )}
        </div>
      </div>
    </PageTransition>
  );
}
