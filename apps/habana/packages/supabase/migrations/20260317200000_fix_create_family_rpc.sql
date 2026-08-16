-- ============================================================
-- Fix: Create family RPC to avoid RLS SELECT conflict
-- Migration: 20260317200000_fix_create_family_rpc
-- Date: 2026-03-17
--
-- Problem: INSERT into families succeeds (policy: WITH CHECK true),
-- but .select().single() fails because the SELECT policy
-- (is_my_family) requires user to be in family_members first.
-- ============================================================

CREATE OR REPLACE FUNCTION create_family_with_member(p_name text)
RETURNS uuid AS $$
DECLARE
  v_family_id uuid;
BEGIN
  INSERT INTO families (name) VALUES (p_name) RETURNING id INTO v_family_id;
  INSERT INTO family_members (family_id, user_id, role)
    VALUES (v_family_id, auth.uid(), 'owner');
  RETURN v_family_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
