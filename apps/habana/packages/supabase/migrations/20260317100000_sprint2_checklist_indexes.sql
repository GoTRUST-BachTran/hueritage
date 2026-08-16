-- Sprint 2: Indexes and unique constraints for checklist upserts
-- ─────────────────────────────────────────────────────────────

-- Unique constraint for checklist_completions upsert (one completion per task per day per child)
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'uq_checklist_completions_task_child_date'
  ) THEN
    ALTER TABLE checklist_completions
      ADD CONSTRAINT uq_checklist_completions_task_child_date
      UNIQUE (task_id, child_id, date);
  END IF;
END $$;

-- Index for faster checklist queries
CREATE INDEX IF NOT EXISTS idx_checklist_tasks_child_active
  ON checklist_tasks(child_id, is_active)
  WHERE is_active = true;

CREATE INDEX IF NOT EXISTS idx_checklist_completions_child_date
  ON checklist_completions(child_id, date);

-- Indexes for sleep/diaper/feeding log queries (today + week range)
CREATE INDEX IF NOT EXISTS idx_sleep_logs_child_started
  ON sleep_logs(child_id, started_at DESC);

CREATE INDEX IF NOT EXISTS idx_diaper_logs_child_time
  ON diaper_logs(child_id, time DESC);

CREATE INDEX IF NOT EXISTS idx_feeding_logs_child_started
  ON feeding_logs(child_id, started_at DESC);

-- Streaks index
CREATE INDEX IF NOT EXISTS idx_streaks_child
  ON streaks(child_id);
