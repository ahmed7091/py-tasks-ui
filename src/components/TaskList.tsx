import { useState } from 'react';
import { CheckCircle2, Circle, ListChecks, Pencil, RotateCcw, Trash2, X } from 'lucide-react';
import { PRIORITY_STYLES, type Priority, type Task } from '@/lib/api';
import { PriorityPicker } from '@/components/PriorityPicker';

export type StatusFilter = 'all' | 'open' | 'done';
export type SortMode = 'manual' | 'priority';

interface TaskListProps {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  statusFilter: StatusFilter;
  sortMode: SortMode;
  query: string;
  busyIds: Set<number>;
  onToggle: (task: Task) => void;
  onDelete: (task: Task) => void;
  onUpdate: (id: number, fields: { title?: string; priority?: Priority }) => void;
  onRetry: () => void;
}

function SortableTaskRow({
  task,
  busy,
  onToggle,
  onDelete,
  onUpdate,
}: {
  task: Task;
  busy: boolean;
  onToggle: (task: Task) => void;
  onDelete: (task: Task) => void;
  onUpdate: (id: number, fields: { title?: string; priority?: Priority }) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(task.title);
  const [draftPriority, setDraftPriority] = useState<Priority>(task.priority);
  const style = PRIORITY_STYLES[task.priority];

  const startEdit = () => {
    setDraft(task.title);
    setDraftPriority(task.priority);
    setEditing(true);
  };

  const commit = () => {
    const title = draft.trim();
    if (!title || title.length > 50) return;
    const fields: { title?: string; priority?: Priority } = {};
    if (title !== task.title) fields.title = title;
    if (draftPriority !== task.priority) fields.priority = draftPriority;
    if (Object.keys(fields).length > 0) onUpdate(task.id, fields);
    setEditing(false);
  };

  if (editing) {
    return (
      <li className="rounded-2xl border border-blue-300 bg-blue-50/40 p-4 shadow-sm ring-4 ring-blue-100 dark:border-blue-800 dark:bg-blue-950/40 dark:ring-blue-900/50">
        <label className="block text-xs font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400">
          Title
        </label>
        <input
          autoFocus
          value={draft}
          maxLength={50}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commit();
            if (e.key === 'Escape') setEditing(false);
          }}
          className="mt-1.5 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-stone-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-200 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100"
        />
        <div className="mt-1 text-right text-xs text-stone-400 dark:text-stone-500">{draft.length}/50</div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <PriorityPicker size="sm" value={draftPriority} onChange={setDraftPriority} />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-stone-600 transition hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"
            >
              <X className="h-4 w-4" /> Cancel
            </button>
            <button
              type="button"
              onClick={commit}
              disabled={!draft.trim()}
              className="rounded-lg bg-stone-800 px-3 py-1.5 text-sm font-medium text-white shadow-sm transition hover:bg-stone-700 disabled:opacity-40 dark:bg-white dark:text-stone-900 dark:hover:bg-stone-200"
            >
              Save
            </button>
          </div>
        </div>
      </li>
    );
  }

  return (
    <li
      className={`group relative flex items-start gap-3 rounded-2xl border bg-white p-4 shadow-sm transition-all duration-200 hover:shadow-md dark:bg-stone-900 ${
        task.done
          ? 'border-stone-200/70 bg-stone-50/70 dark:border-stone-800 dark:bg-stone-900/50'
          : 'border-stone-200 dark:border-stone-800'
      } ${busy ? 'opacity-50' : ''}`}
    >
      <button
        type="button"
        aria-label={task.done ? 'Mark as not done' : 'Mark as done'}
        onClick={() => onToggle(task)}
        disabled={busy}
        className="mt-0.5 shrink-0 rounded-full transition hover:scale-110 active:scale-95"
      >
        {task.done ? (
          <CheckCircle2 className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
        ) : (
          <Circle className="h-6 w-6 text-stone-300 transition-colors hover:text-emerald-500 dark:text-stone-600 dark:hover:text-emerald-400" />
        )}
      </button>

      <div className="min-w-0 flex-1">
        <p
          className={`break-words text-sm font-medium leading-relaxed sm:text-base ${
            task.done
              ? 'text-stone-400 line-through dark:text-stone-500'
              : 'text-stone-800 dark:text-stone-100'
          }`}
        >
          {task.title}
        </p>
        <div className="mt-1.5">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${style.chip}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
            {style.label}
          </span>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1 self-start opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
        <button
          type="button"
          aria-label="Edit task"
          onClick={startEdit}
          disabled={busy}
          className="rounded-lg p-2 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700 dark:hover:bg-stone-800 dark:hover:text-stone-200"
        >
          <Pencil className="h-4 w-4" />
        </button>
        <button
          type="button"
          aria-label="Delete task"
          onClick={() => onDelete(task)}
          disabled={busy}
          className="rounded-lg p-2 text-stone-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950 dark:hover:text-rose-400"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </li>
  );
}

function SkeletonRow() {
  return (
    <li className="flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-900">
      <div className="h-6 w-6 animate-pulse rounded-full bg-stone-200 dark:bg-stone-700" />
      <div className="flex-1 space-y-2">
        <div className="h-4 w-2/3 animate-pulse rounded bg-stone-200 dark:bg-stone-700" />
        <div className="h-3 w-16 animate-pulse rounded bg-stone-100 dark:bg-stone-800" />
      </div>
    </li>
  );
}

export function TaskList({
  tasks,
  loading,
  error,
  statusFilter,
  sortMode,
  query,
  busyIds,
  onToggle,
  onDelete,
  onUpdate,
  onRetry,
}: TaskListProps) {
  if (error) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center dark:border-rose-900 dark:bg-rose-950/40">
        <p className="font-medium text-rose-800 dark:text-rose-300">{error}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-rose-700"
        >
          <RotateCcw className="h-4 w-4" /> Try again
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <ul className="space-y-3">
        <SkeletonRow />
        <SkeletonRow />
        <SkeletonRow />
      </ul>
    );
  }

  if (tasks.length === 0) {
    const filtered = query.trim() !== '' || statusFilter !== 'all';
    return (
      <div className="rounded-2xl border border-dashed border-stone-300 bg-white/60 p-12 text-center dark:border-stone-700 dark:bg-stone-900/60">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-stone-100 dark:bg-stone-800">
          <ListChecks className="h-7 w-7 text-stone-400 dark:text-stone-500" />
        </div>
        <p className="mt-4 font-semibold text-stone-700 dark:text-stone-200">
          {filtered ? 'No matching tasks' : 'All clear!'}
        </p>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          {filtered
            ? 'Try a different search or filter.'
            : 'Add your first task using the box above.'}
        </p>
      </div>
    );
  }

  if (sortMode === 'priority') {
    const rank: Record<Priority, number> = { critical: 0, high: 1, normal: 2, low: 3 };
    const sorted = [...tasks].sort((a, b) => {
      if (a.done !== b.done) return a.done ? 1 : -1;
      return rank[a.priority] - rank[b.priority];
    });
    return (
      <ul className="space-y-3">
        {sorted.map((task) => (
          <SortableTaskRow
            key={task.id}
            task={task}
            busy={busyIds.has(task.id)}
            onToggle={onToggle}
            onDelete={onDelete}
            onUpdate={onUpdate}
          />
        ))}
      </ul>
    );
  }

  return (
    <ul className="space-y-3">
      {tasks.map((task) => (
        <SortableTaskRow
          key={task.id}
          task={task}
          busy={busyIds.has(task.id)}
          onToggle={onToggle}
          onDelete={onDelete}
          onUpdate={onUpdate}
        />
      ))}
    </ul>
  );
}
