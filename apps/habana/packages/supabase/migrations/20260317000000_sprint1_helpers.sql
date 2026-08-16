-- ============================================================
-- Sprint 1 Helpers
-- Migration: 20260317000000_sprint1_helpers
-- Date: 2026-03-17
-- ============================================================

-- ─── Auto-create notification_settings on new user ────────
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO notification_settings (user_id)
  VALUES (NEW.id)
  ON CONFLICT (user_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_profile_created
  AFTER INSERT ON profiles
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ─── Auto-generate invite code on family creation ─────────
CREATE OR REPLACE FUNCTION generate_invite_code()
RETURNS TRIGGER AS $$
DECLARE
  code text;
  chars text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  i int;
BEGIN
  IF NEW.invite_code IS NULL THEN
    LOOP
      code := '';
      FOR i IN 1..8 LOOP
        code := code || substr(chars, floor(random() * length(chars) + 1)::int, 1);
      END LOOP;
      -- Check uniqueness
      EXIT WHEN NOT EXISTS (SELECT 1 FROM families WHERE invite_code = code);
    END LOOP;
    NEW.invite_code := code;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER families_auto_invite_code
  BEFORE INSERT ON families
  FOR EACH ROW EXECUTE FUNCTION generate_invite_code();

-- ─── Auto-create streak row for new child ─────────────────
CREATE OR REPLACE FUNCTION handle_new_child()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO streaks (child_id) VALUES (NEW.id)
  ON CONFLICT (child_id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_child_created
  AFTER INSERT ON children
  FOR EACH ROW EXECUTE FUNCTION handle_new_child();

-- NOTE: All RLS policies are defined in 20260316000000_initial_schema.sql
-- Duplicate policy definitions were removed from this migration to avoid conflicts.
