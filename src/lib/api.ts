import { createClient } from '@supabase/supabase-js';

export type Priority = 'low' | 'normal' | 'high' | 'critical';

export const PRIORITIES: Priority[] = ['low', 'normal', 'high', 'critical'];

export interface Task {
  id: number;
  title: string;
  priority: Priority;
  done: boolean;
}

const supabase = createClient(
  "https://hismfjnuamtupotsseqh.supabase.co",
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imhpc21mam51YW10dXBvdHNzZXFoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTgyMTYyMTYsImV4cCI6MjExMzc5MjIxNn0.TiQkEHeqewnTT7ukjdSp4VVP5EydRNZfeHMxxrNs3AM",
);

export async function listTasks(): Promise<Task[]> {
  const { data, error } = await supabase
    .from('tasks')
    .select('id, title, priority, done')
    .order('id', { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as Task[];
}

export async function createTask(input: {
  title: string;
  priority: Priority;
}): Promise<Task | null> {
  const { data, error } = await supabase
    .from('tasks')
    .insert(input)
    .select('id, title, priority, done')
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as Task) ?? null;
}

export async function updateTask(
  id: number,
  fields: Partial<Omit<Task, 'id'>>,
): Promise<void> {
  if (Object.keys(fields).length === 0) return;
  const { data, error } = await supabase.from('tasks').update(fields).eq('id', id).select('id');
  if (error) throw new Error(error.message);
  if (!data?.length) throw new Error('Task no longer exists. Refresh the list.');
}

export async function deleteTask(id: number): Promise<void> {
  const { error } = await supabase.from('tasks').delete().eq('id', id);
  if (error) throw new Error(error.message);
}

export async function deleteCompletedTasks(ids: number[]): Promise<void> {
  const { error } = await supabase.from('tasks').delete().in('id', ids).eq('done', true);
  if (error) throw new Error(error.message);
}

export interface PriorityStyle {
  label: string;
  chip: string;
  segment: string;
  dot: string;
}

export const PRIORITY_STYLES: Record<Priority, PriorityStyle> = {
  low: {
    label: 'Low',
    chip: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:ring-slate-700',
    segment: 'bg-slate-600 text-white shadow-sm',
    dot: 'bg-slate-400',
  },
  normal: {
    label: 'Normal',
    chip: 'bg-blue-50 text-blue-700 ring-1 ring-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:ring-blue-800',
    segment: 'bg-blue-600 text-white shadow-sm',
    dot: 'bg-blue-500',
  },
  high: {
    label: 'High',
    chip: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:ring-amber-800',
    segment: 'bg-amber-500 text-white shadow-sm',
    dot: 'bg-amber-500',
  },
  critical: {
    label: 'Critical',
    chip: 'bg-rose-50 text-rose-700 ring-1 ring-rose-200 dark:bg-rose-950 dark:text-rose-300 dark:ring-rose-800',
    segment: 'bg-rose-600 text-white shadow-sm',
    dot: 'bg-rose-500',
  },
};
