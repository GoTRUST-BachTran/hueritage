-- ============================================================
-- HaBaNa BabyCare — Add nickname column to children
-- Migration: add_nickname_to_children
-- Date: 2026-03-19
-- Description: Add nickname (tên gọi ở nhà) column to children table
-- ============================================================

ALTER TABLE children ADD COLUMN IF NOT EXISTS nickname text;
