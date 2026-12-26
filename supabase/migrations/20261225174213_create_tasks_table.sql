/*
# Create tasks table (single-tenant, no auth)

1. New Tables
- `tasks`
  - `id` (integer, primary key, generated as identity) — matches the py-tasks API's numeric task id
  - `title` (text, not null, max 50 chars) — task title
  - `priority` (text, not null, default 'normal') — one of: low, normal, high, critical
  - `done` (boolean, not null, default false) — completion flag
  - `created_at` (timestamptz, default now())

2. Security
- Enable RLS on `tasks`.
- Grant SELECT, INSERT, UPDATE, DELETE to `anon` + `authenticated` so the Data API can reach the table.
- Allow anon + authenticated CRUD with `USING (true)` / `WITH CHECK (true)` because this is a
  single-tenant, no-sign-in app where the task list is intentionally shared/public.

3. Notes
- Mirrors the py-tasks FastAPI schema (`app/schema.sql`) so the frontend can talk to either
  backend interchangeably.
- A CHECK constraint keeps `priority` limited to the API's four enum values.
*/

CREATE TABLE IF NOT EXISTS tasks (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title text NOT NULL CHECK (char_length(title) <= 50),
  priority text NOT NULL DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'critical')),
  done boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON tasks TO anon, authenticated;
GRANT USAGE ON SEQUENCE tasks_id_seq TO anon, authenticated;

DROP POLICY IF EXISTS "tasks_select" ON tasks;
CREATE POLICY "tasks_select" ON tasks FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "tasks_insert" ON tasks;
CREATE POLICY "tasks_insert" ON tasks FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "tasks_update" ON tasks;
CREATE POLICY "tasks_update" ON tasks FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "tasks_delete" ON tasks;
CREATE POLICY "tasks_delete" ON tasks FOR DELETE
TO anon, authenticated USING (true);