-- ============================================================
-- HaBaNa BabyCare — Pincode Auth Migration
-- Migration: pincode_auth
-- Date: 2026-03-18
-- Description: Switch from SMS OTP to admin-managed pincode auth
--   - Add must_change_pin flag to profiles
--   - Remove unused pin_hash column (PIN is now Supabase Auth password)
--   - Add RPC to create users with phone + default pincode (admin only)
-- ============================================================

-- Ensure pgcrypto is available for password hashing
CREATE EXTENSION IF NOT EXISTS pgcrypto SCHEMA extensions;

-- Add must_change_pin flag (default true = first login must change)
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS must_change_pin boolean NOT NULL DEFAULT true;

-- Remove pin_hash — no longer needed (password stored in auth.users)
ALTER TABLE profiles DROP COLUMN IF EXISTS pin_hash;

-- ============================================================
-- Admin user creation: Use GoTrue Admin API (NOT SQL insert)
-- pgcrypto bcrypt is NOT compatible with GoTrue password verification.
-- Create users via: scripts/create-user.sh or Supabase Dashboard.
-- ============================================================
-- Drop old function if exists (was broken — pgcrypto hash incompatible with GoTrue)
DROP FUNCTION IF EXISTS admin_create_user(text, text, text, text);
