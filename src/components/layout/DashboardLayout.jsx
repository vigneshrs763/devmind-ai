import React, { useMemo, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate, Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard,
  Bot,
  Github,
  Code2,
  FolderKanban,
  Gauge,
  FileBarChart2,
  Settings,
  Search,
  Bell,
  Menu,
  X,
  Palette,
  LogOut,
  User,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  Sparkles,
} from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { Badge } from '../common/Badge';
import { useAuth } from '../../context/AuthContext';
import { useTheme, ACCENT_THEMES } from '../../context/ThemeContext';
import { useToast } from '../../context/ToastContext';
import { NOTIFICATIONS_DEMO } from '../../data/demoData';
import { cn, getInitials } from '../../utils/cn';

const SIDEBAR_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/assistant', label: 'AI Assistant', icon: Bot },
  { to: '/github', label: 'GitHub Intelligence', icon: Github },
  { to: '/code-analyzer', label: 'Code Analyzer', icon: Code2 },
  { to: '/project-analyzer', label: 'Project Analyzer', icon: FolderKanban },
  { to: '/productivity', label: 'Productivity', icon: Gauge },
  { to: '/reports', label: 'Reports', icon: FileBarChart2 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function DashboardLayout() {
  const { user, isAuthenticated, backendStatus, logout } = useAuth();
  const { accent, setAccent, ambientGlow, setAmbientGlow, compactSidebar, setCompactSidebar } = useTheme();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [notifications, setNotifications] = useState(NOTIFICATIONS_DEMO);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const currentPageLabel = useMemo(() => {
    const match = SIDEBAR_ITEMS.find((item) => location.pathname.startsWith(item.to));
    return match ? match.label : 'Workspace';
  }, [location.pathname]);

  const closeMenus = () => {
    setNotifOpen(false);
    setThemeOpen(false);
    setProfileOpen(false);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim().toLowerCase();
    if (!q) return;
    const target = SIDEBAR_ITEMS.find((item) => item.label.toLowerCase().includes(q));
    if (target) {
      navigate(target.to);
      setSearchQuery('');
      showToast({ title: `Navigated to ${target.label}`, type: 'info', duration: 2000 });
    } else {
      navigate(`/assistant?prompt=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      showToast({
        title: 'Opened in AI Assistant',
        description: 'Sent your query to the frontend simulation workspace.',
        type: 'info',
      });
    }
  };

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast({ title: 'All notifications marked as read', type: 'success' });
  };

  const handleSignOut = async () => {
    await logout();
    showToast({ title: isAuthenticated ? 'Signed out cleanly' : 'Exited demo workspace', type: 'info' });
    navigate('/');
  };

  const renderNavLinks = (collapsed = false) => (
    <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto scrollbar-thin">
      {SIDEBAR_ITEMS.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          onClick={() => setMobileOpen(false)}
          className={({ isActive }) =>
            cn(
              'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200',
              isActive
                ? 'bg-[var(--accent-primary)]/15 text-white border border-[var(--accent-primary)]/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                : 'text-slate-400 hover:bg-white/[0.05] hover:text-slate-100 border border-transparent',
              collapsed && 'justify-center px-2'
            )
          }
          title={collapsed ? label : undefined}
        >
          {({ isActive }) => (
            <>
              <Icon
                className={cn(
                  'h-[18px] w-[18px] shrink-0 transition-colors',
                  isActive ? 'text-[var(--accent-secondary)]' : 'text-slate-400 group-hover:text-slate-200'
                )}
              />
              {!collapsed && <span className="truncate">{label}</span>}
              {!collapsed && isActive && (
                <ChevronRight className="ml-auto h-3.5 w-3.5 text-[var(--accent-primary)]" />
              )}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-[#080B14] text-slate-100 flex relative overflow-x-clip">
      {/* Subtle Ambient Lights */}
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden transition-opacity duration-500"
        style={{ opacity: 'var(--ambient-opacity)' }}
      >
        <div className="absolute -top-40 -left-24 h-96 w-96 rounded-full bg-[var(--accent-primary)]/12 blur-[120px]" />
        <div className="absolute top-1/3 -right-32 h-96 w-96 rounded-full bg-[var(--accent-secondary)]/10 blur-[130px]" />
      </div>

      {/* Desktop Sidebar */}
      <motion.aside
        animate={{ width: compactSidebar ? 76 : 256 }}
        transition={{ duration: 0.22, ease: 'easeInOut' }}
        className="hidden lg:flex flex-col sticky top-0 h-screen shrink-0 border-r border-white/[0.07] bg-[#0B0F1A]/90 backdrop-blur-xl z-30"
      >
        <div className="flex h-16 items-center justify-between px-4 border-b border-white/[0.06]">
          <Link to="/" className="overflow-hidden">
            <BrandLogo showWordmark={!compactSidebar} size="sm" />
          </Link>
          <button
            type="button"
            onClick={() => setCompactSidebar((prev) => !prev)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/[0.06] hover:text-white transition-colors"
            aria-label={compactSidebar ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {compactSidebar ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>

        {renderNavLinks(compactSidebar)}

        <div className="p-3 border-t border-white/[0.06]">
          {!compactSidebar ? (
            <div className="rounded-xl bg-gradient-to-br from-[var(--accent-primary)]/15 to-[var(--accent-secondary)]/10 border border-white/10 p-3.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <Sparkles className="h-3.5 w-3.5 text-[var(--accent-secondary)]" />
                {isAuthenticated && backendStatus.dbConnected
                  ? 'MongoDB Synced'
                  : backendStatus.dbConnected
                  ? 'DB Ready (Sign in)'
                  : 'Preview Workspace'}
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                {isAuthenticated && backendStatus.dbConnected
                  ? `Persisting data in ${backendStatus.database}.`
                  : backendStatus.dbConnected
                  ? 'Sign in to load and persist your personal records.'
                  : 'Add MONGODB_URI to server/.env for live database sync.'}
              </p>
              <Link
                to={isAuthenticated ? '/settings' : '/login'}
                className="mt-2.5 inline-flex text-[11px] font-medium text-[var(--accent-secondary)] hover:underline"
              >
                {isAuthenticated ? 'View integration settings →' : 'Sign in / Create account →'}
              </Link>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleSignOut}
              className="flex w-full items-center justify-center rounded-xl p-2.5 text-slate-400 hover:bg-white/[0.06] hover:text-rose-300"
              aria-label="Sign out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </motion.aside>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-black/65 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="fixed inset-y-0 left-0 z-50 w-64 flex flex-col border-r border-white/10 bg-[#0B0F1A] lg:hidden"
            >
              <div className="flex h-16 items-center justify-between px-4 border-b border-white/[0.06]">
                <Link to="/" onClick={() => setMobileOpen(false)}>
                  <BrandLogo size="sm" />
                </Link>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-white/[0.06] hover:text-white"
                  aria-label="Close navigation"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {renderNavLinks(false)}
              <div className="p-3 border-t border-white/[0.06]">
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm text-rose-300 hover:bg-rose-500/10"
                >
                  <LogOut className="h-4 w-4" />
                  Exit Demo Workspace
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        {/* Topbar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-white/[0.06] bg-[#080B14]/80 px-4 sm:px-6 backdrop-blur-xl">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 text-slate-300 hover:bg-white/[0.06]"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="hidden sm:flex items-center gap-2 text-sm">
              <span className="text-slate-500">DevMind</span>
              <span className="text-slate-600">/</span>
              <span className="font-medium text-white truncate">{currentPageLabel}</span>
            </div>

            <form
              onSubmit={handleSearchSubmit}
              className="relative flex-1 max-w-sm ml-auto sm:ml-4"
            >
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search pages or ask AI..."
                className="w-full h-9 rounded-xl border border-white/10 bg-[#101522]/90 pl-9 pr-3 text-xs sm:text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-primary)]/60 focus:ring-2 focus:ring-[var(--accent-primary)]/20 transition-all"
              />
            </form>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Badge
              tone={
                isAuthenticated && backendStatus.dbConnected
                  ? 'emerald'
                  : backendStatus.dbConnected
                  ? 'cyan'
                  : 'amber'
              }
              className="hidden xl:inline-flex"
            >
              {isAuthenticated && backendStatus.dbConnected
                ? 'MongoDB Live'
                : backendStatus.dbConnected
                ? 'DB Ready'
                : 'Preview Mode'}
            </Badge>

            {/* Theme Control */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  const next = !themeOpen;
                  closeMenus();
                  setThemeOpen(next);
                }}
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#101522] text-slate-300 hover:text-white hover:border-white/20 transition-colors"
                aria-label="Theme controls"
              >
                <Palette className="h-4 w-4" />
              </button>
              <AnimatePresence>
                {themeOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                    transition={{ duration: 0.16 }}
                    className="absolute right-0 mt-2 w-56 glass rounded-2xl p-3 shadow-card border border-white/10 z-50"
                  >
                    <p className="text-xs font-semibold text-white mb-2.5">Workspace Accent</p>
                    <div className="space-y-1.5">
                      {ACCENT_THEMES.map((theme) => (
                        <button
                          key={theme.id}
                          type="button"
                          onClick={() => {
                            setAccent(theme.id);
                            showToast({ title: `Accent switched to ${theme.name}`, type: 'info', duration: 1800 });
                          }}
                          className={cn(
                            'flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs transition-colors',
                            accent === theme.id
                              ? 'bg-white/10 text-white'
                              : 'text-slate-300 hover:bg-white/[0.05]'
                          )}
                        >
                          <span className="flex items-center gap-2">
                            <span
                              className="h-3 w-3 rounded-full"
                              style={{
                                background: `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`,
                              }}
                            />
                            {theme.name}
                          </span>
                          {accent === theme.id && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                        </button>
                      ))}
                    </div>
                    <div className="mt-3 pt-2.5 border-t border-white/[0.08] flex items-center justify-between">
                      <span className="text-xs text-slate-300">Ambient Glow</span>
                      <button
                        type="button"
                        onClick={() => setAmbientGlow((prev) => !prev)}
                        className={cn(
                          'relative h-5 w-9 rounded-full transition-colors',
                          ambientGlow ? 'bg-[var(--accent-primary)]' : 'bg-white/15'
                        )}
                        aria-label="Toggle ambient glow"
                      >
                        <span
                          className={cn(
                            'absolute top-0.5 h-4 w-4 rounded-full bg-white transition-transform',
                            ambientGlow ? 'left-4' : 'left-0.5'
                          )}
                        />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  const next = !notifOpen;
                  closeMenus();
                  setNotifOpen(next);
                }}
                className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#101522] text-slate-300 hover:text-white hover:border-white/20 transition-colors"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-cyan-400 ring-2 ring-[#101522]" />
                )}
              </button>
              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                    transition={{ duration: 0.16 }}
                    className="absolute right-0 mt-2 w-80 glass rounded-2xl shadow-card border border-white/10 overflow-hidden z-50"
                  >
                    <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.08]">
                      <span className="text-xs font-semibold text-white">
                        Notifications {unreadCount > 0 && `(${unreadCount})`}
                      </span>
                      <button
                        type="button"
                        onClick={markAllRead}
                        className="text-[11px] text-[var(--accent-secondary)] hover:underline"
                      >
                        Mark all read
                      </button>
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-white/[0.05]">
                      {notifications.map((n) => (
                        <div
                          key={n.id}
                          className={cn(
                            'px-4 py-3 transition-colors hover:bg-white/[0.03]',
                            !n.read && 'bg-[var(--accent-primary)]/[0.06]'
                          )}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-xs text-slate-200 leading-snug">{n.title}</p>
                            {!n.read && <span className="mt-1 h-1.5 w-1.5 rounded-full bg-cyan-400 shrink-0" />}
                          </div>
                          <div className="mt-1 flex items-center gap-2 text-[10px] text-slate-500">
                            <span>{n.category}</span>
                            <span>•</span>
                            <span>{n.time}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  const next = !profileOpen;
                  closeMenus();
                  setProfileOpen(next);
                }}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-[#101522] p-1 pr-2.5 hover:border-white/20 transition-colors"
                aria-label="Profile menu"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg accent-gradient-bg text-xs font-semibold text-white">
                  {getInitials(user.name)}
                </span>
                <span className="hidden md:block text-xs font-medium text-slate-200 max-w-[110px] truncate">
                  {user.name}
                </span>
              </button>
              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                    transition={{ duration: 0.16 }}
                    className="absolute right-0 mt-2 w-60 glass rounded-2xl p-2 shadow-card border border-white/10 z-50"
                  >
                    <div className="px-3 py-2 border-b border-white/[0.08] mb-1">
                      <p className="text-xs font-semibold text-white truncate">{user.name}</p>
                      <p className="text-[11px] text-slate-400 truncate">{user.email}</p>
                      <span className="mt-1.5 inline-block text-[10px] text-cyan-300 font-mono">
                        {isAuthenticated ? 'MongoDB Authenticated Session' : 'Demo Preview Session'}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        closeMenus();
                        navigate('/settings');
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-slate-300 hover:bg-white/[0.06] hover:text-white"
                    >
                      <User className="h-3.5 w-3.5" />
                      Profile &amp; Settings
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        closeMenus();
                        navigate('/github');
                      }}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-slate-300 hover:bg-white/[0.06] hover:text-white"
                    >
                      <Github className="h-3.5 w-3.5" />
                      GitHub Integration
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        closeMenus();
                        handleSignOut();
                      }}
                      className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs text-rose-300 hover:bg-rose-500/10"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Exit Demo Workspace
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Close dropdowns when clicking content */}
        <main
          className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-[1440px] w-full mx-auto"
          onClick={() => {
            if (notifOpen || themeOpen || profileOpen) closeMenus();
          }}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
