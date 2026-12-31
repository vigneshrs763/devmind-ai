import React, { useEffect, useMemo, useState } from 'react';
import {
  Flame,
  Plus,
  CheckCircle2,
  Circle,
  Trash2,
  Target,
  Award,
  Layers,
  ShieldCheck,
  Star,
  Sparkles,
  Minus,
} from 'lucide-react';
import { PageTransition } from '../../components/common/PageTransition';
import { Card } from '../../components/common/Card';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { ProductivityBarChart } from '../../components/charts/ProductivityBarChart';
import {
  INITIAL_TASKS,
  DAILY_GOALS_INITIAL,
  ACHIEVEMENT_BADGES,
  WEEKLY_ACTIVITY_DATA,
} from '../../data/demoData';
import { API_ENDPOINTS, apiRequest } from '../../services/apiClient';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { cn } from '../../utils/cn';

const BADGE_ICONS = {
  Flame,
  Layers,
  ShieldCheck,
  Star,
  Target,
  Sparkles,
};

const GOAL_COLORS = {
  purple: 'bg-violet-500',
  cyan: 'bg-cyan-500',
  emerald: 'bg-emerald-500',
  amber: 'bg-amber-400',
};

const normalizeId = (item) => ({ ...item, id: item.id || item._id });

export default function ProductivityPage() {
  const { isAuthenticated, backendStatus } = useAuth();
  const { showToast } = useToast();
  const useLiveDb = isAuthenticated && backendStatus.dbConnected;

  const [tasks, setTasks] = useState(INITIAL_TASKS);
  const [goals, setGoals] = useState(DAILY_GOALS_INITIAL);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState('Medium');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    if (!useLiveDb) return;
    let active = true;
    Promise.all([
      apiRequest(API_ENDPOINTS.workspace.tasks),
      apiRequest(API_ENDPOINTS.workspace.goals),
    ])
      .then(([taskRes, goalRes]) => {
        if (!active) return;
        setTasks((taskRes.tasks || []).map(normalizeId));
        setGoals((goalRes.goals || []).map(normalizeId));
      })
      .catch((err) => {
        showToast({ title: 'Could not load MongoDB tasks', description: err.message, type: 'error' });
      });
    return () => {
      active = false;
    };
  }, [useLiveDb, showToast]);

  const completedCount = tasks.filter((t) => t.done).length;
  const productivityScore = useMemo(() => {
    const taskRatio = tasks.length ? completedCount / tasks.length : 0;
    const goalRatio = goals.length
      ? goals.reduce((acc, g) => acc + Math.min(g.current / g.target, 1), 0) / goals.length
      : 0;
    return Math.round(52 + taskRatio * 24 + goalRatio * 24);
  }, [tasks, goals, completedCount]);

  const handleAddTask = async (e) => {
    e.preventDefault();
    const title = newTaskTitle.trim();
    if (!title) return;

    if (useLiveDb) {
      try {
        const res = await apiRequest(API_ENDPOINTS.workspace.tasks, {
          method: 'POST',
          body: JSON.stringify({ title, priority: newTaskPriority, category: 'Sprint', duration: '40m' }),
        });
        setTasks((prev) => [normalizeId(res.task), ...prev]);
        setNewTaskTitle('');
        showToast({ title: 'Task saved to MongoDB', type: 'success', duration: 2000 });
      } catch (err) {
        showToast({ title: 'Failed to create task', description: err.message, type: 'error' });
      }
      return;
    }

    const next = {
      id: `t-${Date.now()}`,
      title,
      category: 'Sprint',
      priority: newTaskPriority,
      done: false,
      duration: '40m',
    };
    setTasks((prev) => [next, ...prev]);
    setNewTaskTitle('');
    showToast({ title: 'Task added (preview mode)', type: 'info', duration: 2000 });
  };

  const toggleTask = async (id) => {
    const currentTask = tasks.find((t) => t.id === id);
    if (!currentTask) return;
    const nextDone = !currentTask.done;
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: nextDone } : t)));

    if (useLiveDb) {
      try {
        await apiRequest(`${API_ENDPOINTS.workspace.tasks}/${id}`, {
          method: 'PATCH',
          body: JSON.stringify({ done: nextDone }),
        });
      } catch (err) {
        setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: currentTask.done } : t)));
        showToast({ title: 'Failed to update task', description: err.message, type: 'error' });
      }
    }
  };

  const deleteTask = async (id) => {
    const prevTasks = tasks;
    setTasks((prev) => prev.filter((t) => t.id !== id));

    if (useLiveDb) {
      try {
        await apiRequest(`${API_ENDPOINTS.workspace.tasks}/${id}`, { method: 'DELETE' });
        showToast({ title: 'Task deleted from MongoDB', type: 'info', duration: 1600 });
      } catch (err) {
        setTasks(prevTasks);
        showToast({ title: 'Failed to delete task', description: err.message, type: 'error' });
      }
    }
  };

  const adjustGoal = async (id, delta) => {
    const goal = goals.find((g) => g.id === id);
    if (!goal) return;
    const step = goal.unit === 'hrs' ? 0.5 : 1;
    const nextVal = Math.max(0, Math.min(goal.target * 1.5, Number((goal.current + delta * step).toFixed(1))));
    setGoals((prev) => prev.map((g) => (g.id === id ? { ...g, current: nextVal } : g)));

    if (useLiveDb) {
      try {
        await apiRequest(`${API_ENDPOINTS.workspace.goals}/${id}`, {
          method: 'PATCH',
          body: JSON.stringify({ current: nextVal }),
        });
      } catch (err) {
        setGoals((prev) => prev.map((g) => (g.id === id ? { ...g, current: goal.current } : g)));
        showToast({ title: 'Failed to save goal', description: err.message, type: 'error' });
      }
    }
  };

  const visibleTasks = tasks.filter((t) => {
    if (filter === 'active') return !t.done;
    if (filter === 'done') return t.done;
    return true;
  });

  const priorityTone = { High: 'rose', Medium: 'amber', Low: 'cyan' };

  return (
    <PageTransition className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl font-bold tracking-tight text-white">Productivity</h1>
            <Badge tone={useLiveDb ? 'emerald' : 'cyan'}>
              {useLiveDb ? 'MongoDB Live Sync' : 'Local Preview'}
            </Badge>
          </div>
          <p className="text-sm text-slate-400">
            Track daily coding goals, manage focused engineering tasks, and monitor your streak.
          </p>
        </div>
      </div>

      {/* Top Highlight Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400">Coding Streak</p>
            <p className="mt-1.5 text-3xl font-bold font-mono text-white">23 days</p>
            <p className="mt-1 text-xs text-amber-300">Personal best: 38 days</p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 border border-amber-500/25 text-amber-300">
            <Flame className="h-6 w-6" />
          </div>
        </Card>

        <Card className="flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400">Live Productivity Score</p>
            <p className="mt-1.5 text-3xl font-bold font-mono text-white">
              {productivityScore}
              <span className="text-base text-slate-500">/100</span>
            </p>
            <p className="mt-1 text-xs text-emerald-400">
              {useLiveDb ? 'Computed from MongoDB tasks & goals' : 'Updates as you check off tasks'}
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/15 border border-violet-500/25 text-violet-300">
            <Target className="h-6 w-6" />
          </div>
        </Card>

        <Card className="flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400">Tasks Completed</p>
            <p className="mt-1.5 text-3xl font-bold font-mono text-white">
              {completedCount}
              <span className="text-base text-slate-500">/{tasks.length}</span>
            </p>
            <p className="mt-1 text-xs text-cyan-300">
              {Math.round(tasks.length ? (completedCount / tasks.length) * 100 : 0)}% daily completion
            </p>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500/15 border border-cyan-500/25 text-cyan-300">
            <CheckCircle2 className="h-6 w-6" />
          </div>
        </Card>
      </div>

      {/* Daily Goals + Task Manager */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <Card className="xl:col-span-5 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-white">Daily Coding Goals</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {useLiveDb ? 'Changes persist directly to MongoDB' : 'Use + / − to adjust preview targets'}
            </p>
          </div>
          <div className="space-y-4">
            {goals.map((goal) => {
              const pct = Math.min(100, Math.round((goal.current / goal.target) * 100));
              return (
                <div key={goal.id} className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-slate-200">{goal.label}</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-slate-400">
                        {goal.current}/{goal.target} {goal.unit}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => adjustGoal(goal.id, -1)}
                          className="h-5 w-5 rounded-md border border-white/10 bg-[#0B0F1A] text-slate-300 hover:text-white flex items-center justify-center"
                          aria-label={`Decrease ${goal.label}`}
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => adjustGoal(goal.id, 1)}
                          className="h-5 w-5 rounded-md border border-white/10 bg-[#0B0F1A] text-slate-300 hover:text-white flex items-center justify-center"
                          aria-label={`Increase ${goal.label}`}
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="h-2 w-full rounded-full bg-white/[0.07] overflow-hidden">
                    <div
                      className={cn('h-full rounded-full transition-all duration-500', GOAL_COLORS[goal.color])}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="xl:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-white">Task Manager</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {useLiveDb ? 'Synced with MongoDB collection: tasks' : 'Prioritize deep engineering work'}
              </p>
            </div>
            <div className="inline-flex rounded-xl border border-white/10 bg-[#0B0F1A] p-1 text-xs">
              {['all', 'active', 'done'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={cn(
                    'rounded-lg px-2.5 py-1 capitalize transition-colors',
                    filter === tab
                      ? 'bg-[var(--accent-primary)]/25 text-white'
                      : 'text-slate-400 hover:text-slate-200'
                  )}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleAddTask} className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              placeholder="Add a new engineering task..."
              className="flex-1 h-10 rounded-xl border border-white/10 bg-[#0B0F1A] px-3.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[var(--accent-primary)]"
            />
            <select
              value={newTaskPriority}
              onChange={(e) => setNewTaskPriority(e.target.value)}
              className="h-10 rounded-xl border border-white/10 bg-[#0B0F1A] px-3 text-xs text-slate-200 focus:outline-none"
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
            <Button type="submit" size="md">
              <Plus className="h-4 w-4" />
              Add
            </Button>
          </form>

          <div className="space-y-2 max-h-[290px] overflow-y-auto pr-1 scrollbar-thin">
            {visibleTasks.map((task) => (
              <div
                key={task.id}
                className={cn(
                  'group flex items-center justify-between gap-3 rounded-xl border px-3.5 py-3 transition-colors',
                  task.done
                    ? 'border-white/[0.05] bg-[#0B0F1A]/50 opacity-70'
                    : 'border-white/[0.08] bg-[#0C111E] hover:border-[var(--accent-primary)]/35'
                )}
              >
                <button
                  type="button"
                  onClick={() => toggleTask(task.id)}
                  className="flex items-center gap-3 text-left min-w-0 flex-1"
                >
                  {task.done ? (
                    <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400 shrink-0" />
                  ) : (
                    <Circle className="h-4.5 w-4.5 text-slate-500 group-hover:text-[var(--accent-secondary)] shrink-0" />
                  )}
                  <span
                    className={cn(
                      'text-sm truncate',
                      task.done ? 'line-through text-slate-500' : 'text-slate-100'
                    )}
                  >
                    {task.title}
                  </span>
                </button>
                <div className="flex items-center gap-2 shrink-0">
                  <Badge tone={priorityTone[task.priority] || 'slate'}>{task.priority}</Badge>
                  <span className="hidden sm:inline text-[11px] font-mono text-slate-500">
                    {task.duration}
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteTask(task.id)}
                    className="text-slate-500 hover:text-rose-400 p-1"
                    aria-label="Delete task"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
            {visibleTasks.length === 0 && (
              <p className="text-center text-xs text-slate-500 py-6">No tasks in this view.</p>
            )}
          </div>
        </Card>
      </div>

      {/* Weekly Chart + Achievement Badges */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <Card className="xl:col-span-6 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-white">Weekly Activity Chart</h2>
            <p className="text-xs text-slate-400 mt-0.5">Focus hours and tasks finished per day</p>
          </div>
          <ProductivityBarChart data={WEEKLY_ACTIVITY_DATA} height={240} />
        </Card>

        <Card className="xl:col-span-6 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-white flex items-center gap-2">
              <Award className="h-4 w-4 text-amber-400" />
              Achievement Badges
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {ACHIEVEMENT_BADGES.filter((b) => b.earned).length} of {ACHIEVEMENT_BADGES.length} unlocked
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {ACHIEVEMENT_BADGES.map((badge) => {
              const Icon = BADGE_ICONS[badge.icon] || Award;
              return (
                <div
                  key={badge.id}
                  className={cn(
                    'rounded-xl border p-3.5 flex items-start gap-3 transition-colors',
                    badge.earned
                      ? 'border-white/10 bg-[#0C111E]'
                      : 'border-dashed border-white/[0.08] bg-[#0B0F1A]/40 opacity-55'
                  )}
                >
                  <div
                    className={cn(
                      'flex h-9 w-9 items-center justify-center rounded-xl shrink-0 border',
                      badge.earned
                        ? 'bg-[var(--accent-primary)]/15 border-[var(--accent-primary)]/30 text-[var(--accent-secondary)]'
                        : 'bg-white/[0.04] border-white/10 text-slate-500'
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white truncate">{badge.title}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">{badge.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>
    </PageTransition>
  );
}
