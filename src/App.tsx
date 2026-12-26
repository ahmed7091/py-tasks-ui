import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  ListChecks,
  Loader2,
  Moon,
  Plus,
  RefreshCw,
  Sun,
  Trash2,
} from 'lucide-react';
import { useTheme } from '@/lib/theme';
import {
  createTask,
  deleteCompletedTasks,
  deleteTask,
  listTasks,
  PRIORITIES,
  updateTask,
  type Priority,
  type Task,
} from '@/lib/api';
import { PriorityPicker } from '@/components/PriorityPicker';
import { TaskList, type SortMode, type StatusFilter } from '@/components/TaskList';
import { ToastProvider, useToast } from '@/components/Toast';

function TaskApp() {
  const { push } = useToast();
  const { theme, toggle } = useTheme();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyIds, setBusyIds] = useState<Set<number>>(new Set());
  const [refreshing, setRefreshing] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState<Priority>('normal');
  const [creating, setCreating] = useState(false);

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [sortMode, setSortMode] = useState<SortMode>('manual');

  const setBusy = (id: number, busy: boolean) =>
    setBusyIds((prev) => {
      const next = new Set(prev);
      if (busy) next.add(id);
      else next.delete(id);
      return next;
    });

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const data = await listTasks();
      setTasks(data);
      setError(null);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Could not load tasks';
      setError(message);
      push('error', message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [push]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const title = newTitle.trim();
    if (!title || title.length > 50 || creating) return;
    setCreating(true);
    try {
      const created = await createTask({ title, priority: newPriority });
      if (created) {
        setTasks((prev) => [...prev, created]);
      } else {
        await refresh();
      }
      setNewTitle('');
      setNewPriority('normal');
      push('success', 'Task added');
    } catch (err) {
      push('error', err instanceof Error ? err.message : 'Could not add the task');
    } finally {
      setCreating(false);
    }
  };

  const handleToggle = async (task: Task) => {
    setBusy(task.id, true);
    try {
      await updateTask(task.id, { done: !task.done });
      setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, done: !t.done } : t)));
    } catch (err) {
      push('error', err instanceof Error ? err.message : 'Could not update the task');
    } finally {
      setBusy(task.id, false);
    }
  };

  const handleUpdate = async (id: number, fields: { title?: string; priority?: Priority }) => {
    setBusy(id, true);
    try {
      await updateTask(id, fields);
      setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...fields } : t)));
      push('success', 'Task updated');
    } catch (err) {
      push('error', err instanceof Error ? err.message : 'Could not update the task');
    } finally {
      setBusy(id, false);
    }
  };

  const handleDelete = async (task: Task) => {
    setBusy(task.id, true);
    try {
      await deleteTask(task.id);
      setTasks((prev) => prev.filter((t) => t.id !== task.id));
      push('success', 'Task deleted');
    } catch (err) {
      push('error', err instanceof Error ? err.message : 'Could not delete the task');
    } finally {
      setBusy(task.id, false);
    }
  };

  const handleClearDone = async () => {
    const ids = tasks.filter((t) => t.done).map((t) => t.id);
    const count = ids.length;
    if (count === 0) return;
    if (!window.confirm(`Delete ${count} completed ${count === 1 ? 'task' : 'tasks'}?`)) return;
    try {
      await deleteCompletedTasks(ids);
      await refresh();
      push('success', `Deleted ${count} completed ${count === 1 ? 'task' : 'tasks'}`);
    } catch (err) {
      push('error', err instanceof Error ? err.message : 'Could not delete completed tasks');
    }
  };

  const visibleTasks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tasks.filter((t) => {
      if (statusFilter === 'open' && t.done) return false;
      if (statusFilter === 'done' && !t.done) return false;
      if (q && !t.title.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [tasks, query, statusFilter]);

  const stats = useMemo(
    () => ({
      total: tasks.length,
      done: tasks.filter((t) => t.done).length,
      priorityCounts: Object.fromEntries(
        PRIORITIES.map((p) => [p, tasks.filter((t) => t.priority === p && !t.done).length]),
      ) as Record<Priority, number>,
    }),
    [tasks],
  );

  const statusTabs: { key: StatusFilter; label: string; icon: React.ReactNode }[] = [
    { key: 'all', label: 'All', icon: <ListChecks className="h-4 w-4" /> },
    { key: 'open', label: 'Open', icon: <Circle className="h-4 w-4" /> },
    { key: 'done', label: 'Done', icon: <CheckCircle2 className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen bg-stone-100 dark:bg-stone-950">
      <div className="pointer-events-none fixed inset-x-0 top-0 h-64 bg-gradient-to-b from-blue-50 to-transparent dark:from-blue-950/60" />

      <main className="relative mx-auto max-w-2xl px-4 pb-24 pt-10 sm:px-6">
        <header className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-900 shadow-lg shadow-stone-900/20 dark:bg-white">
              <ListChecks className="h-6 w-6 text-white dark:text-stone-900" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-50">Tasks</h1>
              <p className="text-sm text-stone-500 dark:text-stone-400">Your tasks, saved as you go</p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Refresh tasks"
              onClick={refresh}
              className="rounded-xl p-2.5 text-stone-500 transition hover:bg-white hover:text-stone-800 hover:shadow-sm dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
            >
              <RefreshCw className={`h-5 w-5 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              onClick={toggle}
              className="rounded-xl p-2.5 text-stone-500 transition hover:bg-white hover:text-stone-800 hover:shadow-sm dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-100"
            >
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
          </div>
        </header>

        <section className="mt-6 grid grid-cols-3 gap-3">
          <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900">
            <p className="text-xs font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400">Open</p>
            <p className="mt-1 text-2xl font-bold text-stone-900 dark:text-stone-50">{stats.total - stats.done}</p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900">
            <p className="text-xs font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400">Done</p>
            <p className="mt-1 text-2xl font-bold text-emerald-600 dark:text-emerald-400">{stats.done}</p>
          </div>
          <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900">
            <p className="text-xs font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400">Critical</p>
            <p className="mt-1 text-2xl font-bold text-rose-600 dark:text-rose-400">{stats.priorityCounts.critical}</p>
          </div>
        </section>

        <form onSubmit={handleCreate} className="mt-6 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900">
          <label htmlFor="new-task" className="sr-only">
            New task title
          </label>
          <div className="flex gap-2">
            <input
              id="new-task"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              maxLength={50}
              placeholder="What needs doing?"
              className="min-w-0 flex-1 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-stone-800 placeholder-stone-400 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 dark:placeholder-stone-600"
            />
            <button
              type="submit"
              disabled={!newTitle.trim() || creating}
              aria-label="Add task"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-700 active:scale-95 disabled:opacity-40 dark:bg-white dark:text-stone-900 dark:hover:bg-stone-200"
            >
              {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              <span className="hidden sm:inline">Add</span>
            </button>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <PriorityPicker value={newPriority} onChange={setNewPriority} size="sm" />
            <span className="text-xs text-stone-400">{newTitle.length}/50</span>
          </div>
        </form>

        <div className="sticky top-0 z-10 -mx-4 mt-6 space-y-3 bg-stone-100/95 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:px-4 dark:bg-stone-950/95">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl bg-white p-1 shadow-sm ring-1 ring-stone-200 dark:bg-stone-900 dark:ring-stone-800">
              {statusTabs.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setStatusFilter(tab.key)}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    statusFilter === tab.key
                      ? 'bg-stone-900 text-white shadow-sm dark:bg-white dark:text-stone-900'
                      : 'text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-100'
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="ml-auto flex items-center gap-2">
              <select
                aria-label="Sort tasks"
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                className="rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-stone-700 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200"
              >
                <option value="manual">Sort: Added</option>
                <option value="priority">Sort: Priority</option>
              </select>
              <button
                type="button"
                onClick={handleClearDone}
                disabled={stats.done === 0}
                className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm font-medium text-stone-600 shadow-sm transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40 disabled:hover:bg-white disabled:hover:text-stone-600 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:bg-rose-950 dark:hover:text-rose-400 dark:disabled:hover:bg-stone-900 dark:disabled:hover:text-stone-300"
              >
                <Trash2 className="h-4 w-4" />
                <span className="hidden sm:inline">Clear done</span>
              </button>
            </div>
          </div>
          <div className="relative">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tasks…"
              className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm text-stone-800 placeholder-stone-400 shadow-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100 dark:placeholder-stone-600"
            />
          </div>
        </div>

        <section className="mt-4">
          <TaskList
            tasks={visibleTasks}
            loading={loading}
            error={tasks.length === 0 ? error : null}
            statusFilter={statusFilter}
            sortMode={sortMode}
            query={query}
            busyIds={busyIds}
            onToggle={handleToggle}
            onDelete={handleDelete}
            onUpdate={handleUpdate}
            onRetry={refresh}
          />
        </section>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <TaskApp />
    </ToastProvider>
  );
}
