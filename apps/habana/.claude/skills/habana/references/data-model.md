# HaBaNa Data Model Reference

## ER Diagram (Simplified)

```
profiles ──1:N── family_members ──N:1── families ──1:N── children
                                                          │
                    ┌─────────┬──────────┬────────────────┤
                    │         │          │                 │
              feeding_logs  sleep_logs  diaper_logs  growth_records
                    │
              ┌─────┴─────┐
              │           │
        vaccination_  supplement_
        records       logs

children ──1:N── food_introductions ──→ child_allergies
children ──1:N── child_milestones
children ──1:N── checklist_tasks ──1:N── checklist_completions
children ──1:N── health_records
children ──1:N── doctor_visits

profiles ──1:N── ai_chat_sessions ──1:N── ai_chat_messages
profiles ──1:N── questions ──1:N── answers
```

## Enums

```sql
-- Gender
CREATE TYPE gender AS ENUM ('male', 'female');

-- Feeding method
CREATE TYPE feeding_method AS ENUM ('breast', 'bottle', 'mixed', 'solid');

-- Feeding log type
CREATE TYPE feeding_type AS ENUM ('breast', 'bottle', 'solid', 'snack', 'drink');

-- Breast side
CREATE TYPE breast_side AS ENUM ('left', 'right', 'both');

-- Diaper type
CREATE TYPE diaper_type AS ENUM ('wet', 'dirty', 'mixed', 'dry');

-- Diaper color (stool)
CREATE TYPE stool_color AS ENUM ('yellow', 'green', 'brown', 'black', 'red', 'white');

-- Sleep quality
CREATE TYPE sleep_quality AS ENUM ('good', 'fair', 'poor', 'disturbed');

-- Sleep location
CREATE TYPE sleep_location AS ENUM ('crib', 'bed', 'stroller', 'car_seat', 'carrier', 'other');

-- Milestone domain
CREATE TYPE milestone_domain AS ENUM (
  'gross_motor', 'fine_motor', 'language', 'cognitive', 'social_emotional'
);

-- Milestone status
CREATE TYPE milestone_status AS ENUM ('not_started', 'emerging', 'achieved');

-- Reaction severity
CREATE TYPE reaction_severity AS ENUM ('none', 'mild', 'moderate', 'severe');

-- Family member role
CREATE TYPE family_role AS ENUM (
  'owner', 'co_parent', 'grandparent', 'caregiver'
);

-- Checklist task type
CREATE TYPE task_type AS ENUM (
  'feeding', 'sleep', 'diaper', 'supplement', 'vaccination',
  'milestone', 'activity', 'custom'
);

-- Meal plan status
CREATE TYPE meal_plan_status AS ENUM ('draft', 'active', 'completed', 'archived');
```

## Key Tables Detail

### children

```sql
CREATE TABLE children (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id UUID REFERENCES families(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  date_of_birth DATE NOT NULL,
  gender gender NOT NULL,
  birth_weight_kg DECIMAL(4,2),
  birth_height_cm DECIMAL(4,1),
  birth_head_cm DECIMAL(4,1),
  feeding_method feeding_method DEFAULT 'breast',
  avatar_url TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes
CREATE INDEX idx_children_family ON children(family_id);
CREATE INDEX idx_children_dob ON children(date_of_birth);
```

### feeding_logs

```sql
CREATE TABLE feeding_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id UUID REFERENCES children(id) ON DELETE CASCADE,
  type feeding_type NOT NULL,
  started_at TIMESTAMPTZ NOT NULL,
  ended_at TIMESTAMPTZ,
  duration_minutes INTEGER,
  breast_side breast_side,          -- for breast feeding
  amount_ml INTEGER,                -- for bottle/drink
  food_description TEXT,            -- for solid
  notes TEXT,
  logged_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes
CREATE INDEX idx_feeding_child_date ON feeding_logs(child_id, started_at);
```

### growth_records

```sql
CREATE TABLE growth_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id UUID REFERENCES children(id) ON DELETE CASCADE,
  measured_at DATE NOT NULL,
  weight_kg DECIMAL(4,2),
  height_cm DECIMAL(4,1),
  head_cm DECIMAL(4,1),
  notes TEXT,
  measured_by UUID REFERENCES profiles(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(child_id, measured_at)  -- One record per day per child
);

CREATE INDEX idx_growth_child_date ON growth_records(child_id, measured_at);
```

## RLS Pattern

Mọi table có child_id đều dùng cùng policy pattern:

```sql
ALTER TABLE {table} ENABLE ROW LEVEL SECURITY;

CREATE POLICY "family_read_{table}" ON {table}
FOR SELECT USING (
  child_id IN (
    SELECT c.id FROM children c
    JOIN family_members fm ON fm.family_id = c.family_id
    WHERE fm.profile_id = auth.uid()
  )
);

CREATE POLICY "family_write_{table}" ON {table}
FOR INSERT WITH CHECK (
  child_id IN (
    SELECT c.id FROM children c
    JOIN family_members fm ON fm.family_id = c.family_id
    WHERE fm.profile_id = auth.uid()
    AND fm.role IN ('owner', 'co_parent')
  )
);
```

## Seed Data

```
vaccines: 20+ vaccines theo lịch tiêm chủng VN (BCG, Hep B, DPT, OPV, MMR, etc.)
milestone_definitions: 100+ milestones across 5 domains
supplements: vitamin D, sắt, DHA, kẽm, canxi
```
