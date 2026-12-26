import { PRIORITY_STYLES, PRIORITIES, type Priority } from '@/lib/api';

interface PriorityPickerProps {
  value: Priority;
  onChange: (p: Priority) => void;
  size?: 'sm' | 'md';
  disabled?: boolean;
}

export function PriorityPicker({ value, onChange, size = 'md', disabled }: PriorityPickerProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Priority"
      className={`inline-flex items-center gap-0.5 rounded-lg bg-stone-100 p-0.5 ring-1 ring-stone-200 dark:bg-stone-800 dark:ring-stone-700 ${
        disabled ? 'opacity-50' : ''
      }`}
    >
      {PRIORITIES.map((p) => {
        const style = PRIORITY_STYLES[p];
        const active = value === p;
        return (
          <button
            key={p}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={disabled}
            onClick={() => onChange(p)}
            className={`flex items-center gap-1.5 rounded-md font-medium transition-all duration-150 ${
              size === 'sm' ? 'px-2 py-1 text-xs' : 'px-2.5 py-1.5 text-xs sm:text-sm'
            } ${
              active
                ? style.segment
                : 'text-stone-500 hover:bg-white hover:text-stone-700 hover:shadow-sm dark:text-stone-400 dark:hover:bg-stone-700 dark:hover:text-stone-100'
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-white/90' : style.dot}`} />
            {style.label}
          </button>
        );
      })}
    </div>
  );
}
