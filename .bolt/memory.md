# Project memory

## Product intent & audience

- Personal, zero-setup task tracker; frontend-only app saving tasks to a built-in online (Supabase) database.
- Must work on any device (including phones) from a shared link with no installs, commands, or configuration.

## Brand personality & voice

- Comfy, approachable, low-friction productivity tool; friendly but concise UI copy.

## Visual design & UX direction

- Polished, non-cookie-cutter design; Inter font; Lucide React icons.
- Single main screen: inline add-task box, task list with complete (circle toggle), edit (pencil), delete (trash) actions.
- Search by text, filter tabs (All / Open / Done), sort by priority or date added.
- Progress counters (open, done, critical) plus a "clear done" bulk action.
- No settings panel and no backend-connection banner — removed once server logic was dropped.
- Top navigation bar holds the moon/sun dark-mode toggle next to the refresh button.
- Full-app dark theme (not background-only): task cards, add-task box, search, filter tabs, priority badges, stat counters, and toasts all get dark styling with readable text.
- Theme persistence: choice remembered per device (localStorage), defaults to the OS `prefers-color-scheme` on first visit; no flash of wrong theme on load.

## Decisions, constraints & rationale

- Vite + React, Tailwind, lucide-react only; `@/` path alias (per `.bolt/prompt`).
- Fully self-contained: tasks persist directly to the built-in Supabase database; the py-tasks FastAPI server connection logic was removed entirely.
- No authentication — single-tenant by design; no secrets in code.
- CORS concerns are moot since no external local API is called.
- Dark mode implemented client-side via Tailwind class strategy + localStorage; no extra packages installed.

## Open questions & assumptions

- Task model (title ≤50 chars, priority low/normal/high/critical, done flag) inferred from the earlier py-tasks API; verify it still matches the Supabase schema.
- Cross-device sync assumed via shared online database; whether the user wants multi-user separation or auth later is unknown.
- Data privacy/retention expectations for the shared demo database are unspecified.
- Theme preference is per-device only; whether the user expects it to follow the account across devices (would require auth/storage) is unknown.