-- ============================================================
-- HaBaNa BabyCare — Initial Schema
-- Migration: 00001_initial_schema
-- Date: 2026-03-16
-- ============================================================

-- ============================================================
-- ENUM TYPES
-- ============================================================

CREATE TYPE gender AS ENUM ('male', 'female');
CREATE TYPE family_role AS ENUM ('owner', 'co_parent', 'grandparent');
CREATE TYPE birth_type AS ENUM ('natural', 'c_section');
CREATE TYPE feeding_method AS ENUM ('breast', 'formula', 'mixed');
CREATE TYPE breast_side AS ENUM ('left', 'right', 'both');
CREATE TYPE meal_type AS ENUM ('breakfast', 'lunch', 'dinner', 'snack');
CREATE TYPE weaning_method AS ENUM ('traditional', 'blw', 'japanese');
CREATE TYPE food_amount AS ENUM ('none', 'little', 'moderate', 'much', 'all');
CREATE TYPE food_reaction AS ENUM ('like', 'neutral', 'dislike');
CREATE TYPE bottle_milk_type AS ENUM ('expressed_breast', 'formula');
CREATE TYPE milk_temperature AS ENUM ('warm', 'cool', 'cold');
CREATE TYPE drink_type AS ENUM ('water', 'juice', 'broth');
CREATE TYPE sleep_type AS ENUM ('night', 'nap');
CREATE TYPE sleep_quality AS ENUM ('good', 'normal', 'hard', 'fussy');
CREATE TYPE sleep_place AS ENUM ('crib', 'bed', 'cradle', 'carrier', 'stroller');
CREATE TYPE diaper_type AS ENUM ('wet', 'dirty', 'both');
CREATE TYPE stool_color AS ENUM ('yellow', 'green', 'brown', 'black', 'white', 'red');
CREATE TYPE stool_consistency AS ENUM ('liquid', 'soft', 'hard', 'seedy');
CREATE TYPE severity AS ENUM ('mild', 'moderate', 'severe');
CREATE TYPE allergy_severity AS ENUM ('mild', 'moderate', 'severe', 'anaphylaxis');
CREATE TYPE vaccination_status AS ENUM ('upcoming', 'done', 'overdue', 'skipped');
CREATE TYPE vaccine_type AS ENUM ('free', 'paid');
CREATE TYPE medicine_frequency AS ENUM ('once_daily', 'twice_daily', 'three_daily', 'as_needed');
CREATE TYPE intake_status AS ENUM ('taken', 'missed', 'postponed');
CREATE TYPE dev_area AS ENUM ('gross_motor', 'fine_motor', 'language', 'cognitive', 'social_emotional', 'sensory');
CREATE TYPE difficulty AS ENUM ('easy', 'medium', 'hard');
CREATE TYPE material_need AS ENUM ('none', 'household', 'purchase');
CREATE TYPE task_type AS ENUM ('auto', 'recurring', 'one_time');
CREATE TYPE task_source AS ENUM ('supplement', 'medicine', 'feeding', 'activity', 'learning', 'custom', 'vaccination', 'doctor_visit');
CREATE TYPE recurrence AS ENUM ('daily', 'weekdays', 'weekends', 'custom_days', 'interval');
CREATE TYPE allergen_group AS ENUM ('milk', 'egg', 'peanut', 'soy', 'wheat', 'shellfish', 'fish', 'tree_nut');
CREATE TYPE education_method AS ENUM ('montessori', 'glenn_doman', 'reggio_emilia', 'shichida');
CREATE TYPE food_intro_status AS ENUM ('testing', 'safe', 'allergic', 'pending');

-- ============================================================
-- HELPER FUNCTION: updated_at trigger
-- ============================================================

CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- CORE: profiles, families, family_members, children
-- ============================================================

CREATE TABLE profiles (
  id          uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL,
  role_label  text,
  avatar_url  text,
  pin_hash    text,
  push_token  text,
  quiet_hours_start time DEFAULT '22:00',
  quiet_hours_end   time DEFAULT '06:00',
  created_at  timestamptz DEFAULT now(),
  updated_at  timestamptz DEFAULT now()
);

CREATE TABLE families (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text NOT NULL,
  invite_code text UNIQUE,
  created_at  timestamptz DEFAULT now()
);

CREATE TABLE family_members (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id   uuid NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  user_id     uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role        family_role NOT NULL,
  joined_at   timestamptz DEFAULT now(),
  UNIQUE (family_id, user_id)
);

CREATE TABLE children (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id           uuid NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  name                text NOT NULL,
  date_of_birth       date NOT NULL,
  gender              gender NOT NULL,
  avatar_url          text,
  birth_weight_g      int,
  birth_height_cm     numeric(4,1),
  birth_head_circ_cm  numeric(4,1),
  birth_type          birth_type,
  gestational_weeks   int,
  feeding_method      feeding_method,
  weaning_method      weaning_method,
  notes               text,
  created_at          timestamptz DEFAULT now(),
  updated_at          timestamptz DEFAULT now()
);

CREATE TRIGGER children_updated_at BEFORE UPDATE ON children
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ============================================================
-- MODULE 1: Growth Tracker
-- ============================================================

CREATE TABLE growth_records (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id      uuid NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  recorded_by   uuid REFERENCES auth.users(id),
  date          date NOT NULL,
  weight_g      int,
  height_cm     numeric(4,1),
  head_circ_cm  numeric(4,1),
  notes         text,
  created_at    timestamptz DEFAULT now(),
  UNIQUE (child_id, date)
);

-- Milestone definitions (seed data)
CREATE TABLE milestone_definitions (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name                text NOT NULL,
  description         text,
  dev_area            dev_area NOT NULL,
  expected_month_min  int NOT NULL,
  expected_month_max  int NOT NULL,
  sort_order          int NOT NULL DEFAULT 0,
  source              text
);

CREATE TABLE child_milestones (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id      uuid NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  milestone_id  uuid NOT NULL REFERENCES milestone_definitions(id),
  achieved      boolean DEFAULT false,
  achieved_date date,
  notes         text,
  created_at    timestamptz DEFAULT now(),
  UNIQUE (child_id, milestone_id)
);

-- Vaccines (seed data)
CREATE TABLE vaccines (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name            text NOT NULL,
  description     text,
  vaccine_type    vaccine_type NOT NULL,
  dose_number     int NOT NULL,
  scheduled_month int NOT NULL,
  notes           text,
  sort_order      int DEFAULT 0
);

CREATE TABLE vaccination_records (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id        uuid NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  vaccine_id      uuid NOT NULL REFERENCES vaccines(id),
  status          vaccination_status DEFAULT 'upcoming',
  scheduled_date  date,
  actual_date     date,
  batch_number    text,
  location        text,
  reaction        text,
  notes           text,
  created_at      timestamptz DEFAULT now(),
  UNIQUE (child_id, vaccine_id)
);

-- Supplements (seed + custom)
CREATE TABLE supplements (
  id                        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name                      text NOT NULL,
  description               text,
  default_dose              text,
  recommended_start_month   int,
  dose_by_weight            boolean DEFAULT false,
  notes                     text,
  sort_order                int DEFAULT 0,
  is_preset                 boolean DEFAULT true
);

CREATE TABLE child_supplements (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id        uuid NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  supplement_id   uuid NOT NULL REFERENCES supplements(id),
  is_active       boolean DEFAULT true,
  custom_dose     text,
  reminder_times  time[],
  started_at      date,
  stopped_at      date,
  notes           text,
  UNIQUE (child_id, supplement_id)
);

CREATE TABLE supplement_logs (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id        uuid NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  supplement_id   uuid NOT NULL REFERENCES supplements(id),
  date            date NOT NULL,
  status          intake_status NOT NULL,
  time_taken      timestamptz,
  logged_by       uuid REFERENCES auth.users(id),
  created_at      timestamptz DEFAULT now(),
  UNIQUE (child_id, supplement_id, date)
);

-- ============================================================
-- MODULE 2: Nutrition
-- ============================================================

CREATE TABLE recipes (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title           text NOT NULL,
  description     text,
  image_url       text,
  age_month_min   int NOT NULL,
  age_month_max   int NOT NULL,
  weaning_method  weaning_method,
  meal_type       meal_type,
  food_group      text,
  cook_time_min   int,
  difficulty      difficulty,
  calories        int,
  protein_g       numeric(5,1),
  fat_g           numeric(5,1),
  carb_g          numeric(5,1),
  iron_mg         numeric(5,2),
  calcium_mg      numeric(5,1),
  tips            text,
  source          text,
  version         int DEFAULT 1,
  created_at      timestamptz DEFAULT now(),
  updated_at      timestamptz DEFAULT now()
);

CREATE TABLE recipe_ingredients (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipe_id   uuid NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
  name        text NOT NULL,
  amount      text,
  sort_order  int DEFAULT 0
);

CREATE TABLE recipe_steps (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipe_id   uuid NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
  step_number int NOT NULL,
  instruction text NOT NULL,
  image_url   text
);

CREATE TABLE recipe_allergens (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipe_id   uuid NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
  allergen    allergen_group NOT NULL,
  UNIQUE (recipe_id, allergen)
);

CREATE TABLE child_allergies (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id        uuid NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  allergen        allergen_group,
  custom_allergen text,
  severity        allergy_severity,
  discovered_date date,
  notes           text,
  created_at      timestamptz DEFAULT now()
);

CREATE TABLE food_introductions (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id            uuid NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  food_name           text NOT NULL,
  started_date        date NOT NULL,
  status              food_intro_status DEFAULT 'testing',
  reaction_type       text,
  reaction_severity   severity,
  notes               text,
  created_at          timestamptz DEFAULT now(),
  updated_at          timestamptz DEFAULT now()
);

CREATE TABLE feeding_logs (
  id                      uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id                uuid NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  logged_by               uuid REFERENCES auth.users(id),
  type                    text NOT NULL CHECK (type IN ('breast', 'bottle', 'solid', 'drink')),
  started_at              timestamptz NOT NULL,
  -- Breast
  breast_side             breast_side,
  duration_min            int,
  -- Bottle
  amount_ml               int,
  milk_type               bottle_milk_type,
  formula_brand           text,
  temperature             milk_temperature,
  finished                boolean,
  -- Solid
  meal                    meal_type,
  food_items              jsonb,
  food_amount             food_amount,
  food_reaction           food_reaction,
  has_allergy_reaction    boolean DEFAULT false,
  allergy_description     text,
  photo_url               text,
  -- Drink
  drink_type              drink_type,
  -- Common
  notes                   text,
  created_at              timestamptz DEFAULT now()
);

CREATE TABLE meal_plans (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id            uuid NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  week_start          date NOT NULL,
  plan_data           jsonb NOT NULL,
  nutrition_summary   jsonb,
  generated_by        text DEFAULT 'ai',
  created_at          timestamptz DEFAULT now(),
  UNIQUE (child_id, week_start)
);

CREATE TABLE shopping_lists (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  family_id     uuid NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  title         text,
  items         jsonb,
  meal_plan_id  uuid REFERENCES meal_plans(id) ON DELETE SET NULL,
  created_at    timestamptz DEFAULT now(),
  updated_at    timestamptz DEFAULT now()
);

-- ============================================================
-- MODULE 3 & 4: Activities & Learning
-- ============================================================

CREATE TABLE activities (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title           text NOT NULL,
  description     text,
  age_month_min   int NOT NULL,
  age_month_max   int NOT NULL,
  dev_area        dev_area NOT NULL,
  difficulty      difficulty,
  duration_min    int,
  material_need   material_need,
  materials       text[],
  instructions    jsonb,
  benefits        text,
  tips            text,
  source          text,
  image_url       text,
  version         int DEFAULT 1,
  created_at      timestamptz DEFAULT now()
);

CREATE TABLE activity_logs (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id        uuid NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  activity_id     uuid REFERENCES activities(id),
  activity_name   text NOT NULL,
  date            date NOT NULL,
  duration_min    int,
  rating          int CHECK (rating >= 1 AND rating <= 5),
  notes           text,
  logged_by       uuid REFERENCES auth.users(id),
  created_at      timestamptz DEFAULT now()
);

CREATE TABLE articles (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title           text NOT NULL,
  slug            text UNIQUE,
  content         text NOT NULL,
  summary         text,
  category        text,
  tags            text[],
  age_month_min   int,
  age_month_max   int,
  image_url       text,
  citations       jsonb,
  read_time_min   int,
  published       boolean DEFAULT false,
  version         int DEFAULT 1,
  created_at      timestamptz DEFAULT now(),
  updated_at      timestamptz DEFAULT now()
);

CREATE TABLE flashcard_sets (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title           text NOT NULL,
  description     text,
  category        text,
  age_month_min   int,
  age_month_max   int,
  method          education_method,
  is_preset       boolean DEFAULT true,
  family_id       uuid REFERENCES families(id) ON DELETE CASCADE,
  card_count      int DEFAULT 0,
  image_url       text,
  created_at      timestamptz DEFAULT now()
);

CREATE TABLE flashcards (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  set_id          uuid NOT NULL REFERENCES flashcard_sets(id) ON DELETE CASCADE,
  front_text      text,
  front_image_url text,
  back_text       text,
  back_image_url  text,
  audio_url       text,
  sort_order      int DEFAULT 0
);

-- ============================================================
-- MODULE 5: Health Care
-- ============================================================

CREATE TABLE sleep_logs (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id    uuid NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  started_at  timestamptz NOT NULL,
  ended_at    timestamptz,
  sleep_type  sleep_type NOT NULL,
  quality     sleep_quality,
  place       sleep_place,
  notes       text,
  logged_by   uuid REFERENCES auth.users(id),
  created_at  timestamptz DEFAULT now()
);

CREATE TABLE diaper_logs (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id            uuid NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  time                timestamptz NOT NULL,
  diaper_type         diaper_type NOT NULL,
  stool_color         stool_color,
  stool_consistency   stool_consistency,
  photo_url           text,
  notes               text,
  logged_by           uuid REFERENCES auth.users(id),
  created_at          timestamptz DEFAULT now()
);

CREATE TABLE health_records (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id        uuid NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  date            timestamptz NOT NULL,
  symptoms        text[],
  temperature_c   numeric(3,1),
  severity        severity,
  photo_url       text,
  notes           text,
  logged_by       uuid REFERENCES auth.users(id),
  created_at      timestamptz DEFAULT now()
);

CREATE TABLE doctor_visits (
  id                      uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id                uuid NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  visit_date              date NOT NULL,
  doctor_name             text,
  facility                text,
  reason                  text,
  diagnosis               text,
  prescription            text,
  prescription_photo_url  text,
  test_results            text,
  test_photo_url          text,
  follow_up_date          date,
  notes                   text,
  created_at              timestamptz DEFAULT now()
);

CREATE TABLE medicines (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id        uuid NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  name            text NOT NULL,
  dosage          text,
  frequency       medicine_frequency NOT NULL,
  reminder_times  time[],
  start_date      date NOT NULL,
  end_date        date,
  is_active       boolean DEFAULT true,
  doctor_visit_id uuid REFERENCES doctor_visits(id) ON DELETE SET NULL,
  notes           text,
  created_at      timestamptz DEFAULT now()
);

CREATE TABLE medicine_logs (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id    uuid NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  medicine_id uuid NOT NULL REFERENCES medicines(id) ON DELETE CASCADE,
  date        date NOT NULL,
  status      intake_status NOT NULL,
  time_taken  timestamptz,
  logged_by   uuid REFERENCES auth.users(id),
  created_at  timestamptz DEFAULT now()
);

-- ============================================================
-- MODULE 6: Daily Checklist
-- ============================================================

CREATE TABLE checklist_tasks (
  id                      uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id                uuid NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  created_by              uuid REFERENCES auth.users(id),
  title                   text NOT NULL,
  task_type               task_type NOT NULL,
  task_source             task_source,
  source_id               uuid,
  scheduled_time          time,
  recurrence              recurrence,
  recurrence_days         int[],
  one_time_date           date,
  reminder_minutes_before int,
  notes                   text,
  is_active               boolean DEFAULT true,
  sort_order              int DEFAULT 0,
  created_at              timestamptz DEFAULT now()
);

CREATE TABLE checklist_completions (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  task_id         uuid NOT NULL REFERENCES checklist_tasks(id) ON DELETE CASCADE,
  child_id        uuid NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  date            date NOT NULL,
  completed       boolean DEFAULT false,
  completed_at    timestamptz,
  completed_by    uuid REFERENCES auth.users(id),
  linked_log_id   uuid,
  linked_log_type text,
  notes           text,
  UNIQUE (task_id, date)
);

CREATE TABLE streaks (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id            uuid NOT NULL REFERENCES children(id) ON DELETE CASCADE UNIQUE,
  current_streak      int DEFAULT 0,
  longest_streak      int DEFAULT 0,
  last_completed_date date,
  updated_at          timestamptz DEFAULT now()
);

-- ============================================================
-- COMMUNITY: Q&A
-- ============================================================

CREATE TABLE questions (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id       uuid NOT NULL REFERENCES auth.users(id),
  title           text NOT NULL,
  body            text NOT NULL,
  tags            text[],
  child_age_months int,
  answer_count    int DEFAULT 0,
  vote_count      int DEFAULT 0,
  is_closed       boolean DEFAULT false,
  created_at      timestamptz DEFAULT now(),
  updated_at      timestamptz DEFAULT now()
);

CREATE TABLE answers (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id uuid NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  author_id   uuid REFERENCES auth.users(id),
  body        text NOT NULL,
  is_ai       boolean DEFAULT false,
  citations   jsonb,
  vote_count  int DEFAULT 0,
  created_at  timestamptz DEFAULT now()
);

CREATE TABLE votes (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES auth.users(id),
  answer_id   uuid NOT NULL REFERENCES answers(id) ON DELETE CASCADE,
  value       int NOT NULL CHECK (value IN (1, -1)),
  created_at  timestamptz DEFAULT now(),
  UNIQUE (user_id, answer_id)
);

CREATE TABLE bookmarks (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES auth.users(id),
  question_id uuid NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  created_at  timestamptz DEFAULT now(),
  UNIQUE (user_id, question_id)
);

-- ============================================================
-- AI
-- ============================================================

CREATE TABLE ai_chat_sessions (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES auth.users(id),
  child_id    uuid REFERENCES children(id) ON DELETE SET NULL,
  title       text,
  created_at  timestamptz DEFAULT now(),
  updated_at  timestamptz DEFAULT now()
);

CREATE TABLE ai_chat_messages (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id  uuid NOT NULL REFERENCES ai_chat_sessions(id) ON DELETE CASCADE,
  role        text NOT NULL CHECK (role IN ('user', 'assistant')),
  content     text NOT NULL,
  citations   jsonb,
  created_at  timestamptz DEFAULT now()
);

CREATE TABLE ai_insights (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id        uuid NOT NULL REFERENCES children(id) ON DELETE CASCADE,
  type            text NOT NULL CHECK (type IN ('weekly', 'monthly')),
  period_start    date NOT NULL,
  period_end      date NOT NULL,
  summary         text NOT NULL,
  data            jsonb,
  recommendations jsonb,
  created_at      timestamptz DEFAULT now(),
  UNIQUE (child_id, type, period_start)
);

-- ============================================================
-- NOTIFICATIONS
-- ============================================================

CREATE TABLE notifications (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid NOT NULL REFERENCES auth.users(id),
  child_id      uuid REFERENCES children(id) ON DELETE CASCADE,
  type          text NOT NULL,
  title         text NOT NULL,
  body          text NOT NULL,
  data          jsonb,
  read          boolean DEFAULT false,
  push_sent     boolean DEFAULT false,
  scheduled_at  timestamptz,
  created_at    timestamptz DEFAULT now()
);

CREATE TABLE notification_settings (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           uuid NOT NULL REFERENCES auth.users(id) UNIQUE,
  vaccination       boolean DEFAULT true,
  supplement        boolean DEFAULT true,
  medicine          boolean DEFAULT true,
  milestone         boolean DEFAULT true,
  weekly_insight    boolean DEFAULT true,
  daily_checklist   boolean DEFAULT true,
  streak_reminder   boolean DEFAULT true,
  community         boolean DEFAULT true
);

-- ============================================================
-- INDEXES
-- ============================================================

-- Tracking logs: child + date
CREATE INDEX idx_growth_records_child_date ON growth_records(child_id, date DESC);
CREATE INDEX idx_sleep_logs_child_started ON sleep_logs(child_id, started_at DESC);
CREATE INDEX idx_feeding_logs_child_started ON feeding_logs(child_id, started_at DESC);
CREATE INDEX idx_diaper_logs_child_time ON diaper_logs(child_id, time DESC);
CREATE INDEX idx_supplement_logs_child_date ON supplement_logs(child_id, date DESC);
CREATE INDEX idx_medicine_logs_child_date ON medicine_logs(child_id, date DESC);
CREATE INDEX idx_activity_logs_child_date ON activity_logs(child_id, date DESC);
CREATE INDEX idx_health_records_child_date ON health_records(child_id, date DESC);

-- Checklist
CREATE INDEX idx_checklist_completions_child_date ON checklist_completions(child_id, date);
CREATE INDEX idx_checklist_tasks_child_active ON checklist_tasks(child_id) WHERE is_active = true;

-- Content: age range
CREATE INDEX idx_recipes_age ON recipes(age_month_min, age_month_max);
CREATE INDEX idx_activities_age ON activities(age_month_min, age_month_max);
CREATE INDEX idx_articles_age ON articles(age_month_min, age_month_max) WHERE published = true;

-- Community
CREATE INDEX idx_questions_created ON questions(created_at DESC);
CREATE INDEX idx_questions_tags ON questions USING GIN(tags);
CREATE INDEX idx_answers_question ON answers(question_id);

-- Notifications
CREATE INDEX idx_notifications_user_unread ON notifications(user_id, created_at DESC) WHERE read = false;
CREATE INDEX idx_notifications_scheduled ON notifications(scheduled_at) WHERE push_sent = false;

-- Family lookup
CREATE INDEX idx_family_members_user ON family_members(user_id);
CREATE INDEX idx_children_family ON children(family_id);

-- Full-text search
CREATE INDEX idx_articles_search ON articles USING GIN(to_tsvector('simple', coalesce(title, '') || ' ' || coalesce(content, '')));
CREATE INDEX idx_questions_search ON questions USING GIN(to_tsvector('simple', coalesce(title, '') || ' ' || coalesce(body, '')));
CREATE INDEX idx_recipes_search ON recipes USING GIN(to_tsvector('simple', coalesce(title, '') || ' ' || coalesce(description, '')));

-- ============================================================
-- RLS HELPER FUNCTIONS
-- ============================================================

CREATE OR REPLACE FUNCTION get_my_family_ids()
RETURNS uuid[] AS $$
  SELECT coalesce(array_agg(family_id), '{}')
  FROM family_members
  WHERE user_id = auth.uid()
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION is_my_child(p_child_id uuid)
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM children c
    JOIN family_members fm ON fm.family_id = c.family_id
    WHERE c.id = p_child_id AND fm.user_id = auth.uid()
  )
$$ LANGUAGE sql SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION is_my_family(p_family_id uuid)
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM family_members
    WHERE family_id = p_family_id AND user_id = auth.uid()
  )
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE families ENABLE ROW LEVEL SECURITY;
ALTER TABLE family_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE children ENABLE ROW LEVEL SECURITY;
ALTER TABLE growth_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE milestone_definitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE child_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE vaccines ENABLE ROW LEVEL SECURITY;
ALTER TABLE vaccination_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE supplements ENABLE ROW LEVEL SECURITY;
ALTER TABLE child_supplements ENABLE ROW LEVEL SECURITY;
ALTER TABLE supplement_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipe_ingredients ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipe_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE recipe_allergens ENABLE ROW LEVEL SECURITY;
ALTER TABLE child_allergies ENABLE ROW LEVEL SECURITY;
ALTER TABLE food_introductions ENABLE ROW LEVEL SECURITY;
ALTER TABLE feeding_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE meal_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE shopping_lists ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE articles ENABLE ROW LEVEL SECURITY;
ALTER TABLE flashcard_sets ENABLE ROW LEVEL SECURITY;
ALTER TABLE flashcards ENABLE ROW LEVEL SECURITY;
ALTER TABLE sleep_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE diaper_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE health_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE doctor_visits ENABLE ROW LEVEL SECURITY;
ALTER TABLE medicines ENABLE ROW LEVEL SECURITY;
ALTER TABLE medicine_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE checklist_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE checklist_completions ENABLE ROW LEVEL SECURITY;
ALTER TABLE streaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE votes ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_insights ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_settings ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- RLS POLICIES
-- ============================================================

-- profiles: user chỉ thấy/sửa profile mình
CREATE POLICY profiles_select ON profiles FOR SELECT USING (id = auth.uid());
CREATE POLICY profiles_insert ON profiles FOR INSERT WITH CHECK (id = auth.uid());
CREATE POLICY profiles_update ON profiles FOR UPDATE USING (id = auth.uid());

-- families: thành viên trong gia đình
CREATE POLICY families_select ON families FOR SELECT USING (is_my_family(id));
CREATE POLICY families_insert ON families FOR INSERT WITH CHECK (true);
CREATE POLICY families_update ON families FOR UPDATE USING (is_my_family(id));
CREATE POLICY families_delete ON families FOR DELETE USING (is_my_family(id));

-- family_members: cùng gia đình
CREATE POLICY family_members_select ON family_members FOR SELECT
  USING (family_id = ANY(get_my_family_ids()));
CREATE POLICY family_members_insert ON family_members FOR INSERT
  WITH CHECK (true);
CREATE POLICY family_members_update ON family_members FOR UPDATE
  USING (family_id = ANY(get_my_family_ids()));
CREATE POLICY family_members_delete ON family_members FOR DELETE
  USING (family_id = ANY(get_my_family_ids()));

-- children: thuộc gia đình mình
CREATE POLICY children_select ON children FOR SELECT USING (is_my_family(family_id));
CREATE POLICY children_insert ON children FOR INSERT WITH CHECK (is_my_family(family_id));
CREATE POLICY children_update ON children FOR UPDATE USING (is_my_family(family_id));
CREATE POLICY children_delete ON children FOR DELETE USING (is_my_family(family_id));

-- Macro: tracking logs (tất cả dùng is_my_child)
-- growth_records
CREATE POLICY growth_records_select ON growth_records FOR SELECT USING (is_my_child(child_id));
CREATE POLICY growth_records_insert ON growth_records FOR INSERT WITH CHECK (is_my_child(child_id));
CREATE POLICY growth_records_update ON growth_records FOR UPDATE USING (is_my_child(child_id));
CREATE POLICY growth_records_delete ON growth_records FOR DELETE USING (is_my_child(child_id));

-- child_milestones
CREATE POLICY child_milestones_select ON child_milestones FOR SELECT USING (is_my_child(child_id));
CREATE POLICY child_milestones_insert ON child_milestones FOR INSERT WITH CHECK (is_my_child(child_id));
CREATE POLICY child_milestones_update ON child_milestones FOR UPDATE USING (is_my_child(child_id));
CREATE POLICY child_milestones_delete ON child_milestones FOR DELETE USING (is_my_child(child_id));

-- vaccination_records
CREATE POLICY vaccination_records_select ON vaccination_records FOR SELECT USING (is_my_child(child_id));
CREATE POLICY vaccination_records_insert ON vaccination_records FOR INSERT WITH CHECK (is_my_child(child_id));
CREATE POLICY vaccination_records_update ON vaccination_records FOR UPDATE USING (is_my_child(child_id));
CREATE POLICY vaccination_records_delete ON vaccination_records FOR DELETE USING (is_my_child(child_id));

-- child_supplements
CREATE POLICY child_supplements_select ON child_supplements FOR SELECT USING (is_my_child(child_id));
CREATE POLICY child_supplements_insert ON child_supplements FOR INSERT WITH CHECK (is_my_child(child_id));
CREATE POLICY child_supplements_update ON child_supplements FOR UPDATE USING (is_my_child(child_id));
CREATE POLICY child_supplements_delete ON child_supplements FOR DELETE USING (is_my_child(child_id));

-- supplement_logs
CREATE POLICY supplement_logs_select ON supplement_logs FOR SELECT USING (is_my_child(child_id));
CREATE POLICY supplement_logs_insert ON supplement_logs FOR INSERT WITH CHECK (is_my_child(child_id));
CREATE POLICY supplement_logs_update ON supplement_logs FOR UPDATE USING (is_my_child(child_id));
CREATE POLICY supplement_logs_delete ON supplement_logs FOR DELETE USING (is_my_child(child_id));

-- child_allergies
CREATE POLICY child_allergies_select ON child_allergies FOR SELECT USING (is_my_child(child_id));
CREATE POLICY child_allergies_insert ON child_allergies FOR INSERT WITH CHECK (is_my_child(child_id));
CREATE POLICY child_allergies_update ON child_allergies FOR UPDATE USING (is_my_child(child_id));
CREATE POLICY child_allergies_delete ON child_allergies FOR DELETE USING (is_my_child(child_id));

-- food_introductions
CREATE POLICY food_introductions_select ON food_introductions FOR SELECT USING (is_my_child(child_id));
CREATE POLICY food_introductions_insert ON food_introductions FOR INSERT WITH CHECK (is_my_child(child_id));
CREATE POLICY food_introductions_update ON food_introductions FOR UPDATE USING (is_my_child(child_id));
CREATE POLICY food_introductions_delete ON food_introductions FOR DELETE USING (is_my_child(child_id));

-- feeding_logs
CREATE POLICY feeding_logs_select ON feeding_logs FOR SELECT USING (is_my_child(child_id));
CREATE POLICY feeding_logs_insert ON feeding_logs FOR INSERT WITH CHECK (is_my_child(child_id));
CREATE POLICY feeding_logs_update ON feeding_logs FOR UPDATE USING (is_my_child(child_id));
CREATE POLICY feeding_logs_delete ON feeding_logs FOR DELETE USING (is_my_child(child_id));

-- meal_plans
CREATE POLICY meal_plans_select ON meal_plans FOR SELECT USING (is_my_child(child_id));
CREATE POLICY meal_plans_insert ON meal_plans FOR INSERT WITH CHECK (is_my_child(child_id));
CREATE POLICY meal_plans_update ON meal_plans FOR UPDATE USING (is_my_child(child_id));
CREATE POLICY meal_plans_delete ON meal_plans FOR DELETE USING (is_my_child(child_id));

-- shopping_lists
CREATE POLICY shopping_lists_select ON shopping_lists FOR SELECT USING (is_my_family(family_id));
CREATE POLICY shopping_lists_insert ON shopping_lists FOR INSERT WITH CHECK (is_my_family(family_id));
CREATE POLICY shopping_lists_update ON shopping_lists FOR UPDATE USING (is_my_family(family_id));
CREATE POLICY shopping_lists_delete ON shopping_lists FOR DELETE USING (is_my_family(family_id));

-- activity_logs
CREATE POLICY activity_logs_select ON activity_logs FOR SELECT USING (is_my_child(child_id));
CREATE POLICY activity_logs_insert ON activity_logs FOR INSERT WITH CHECK (is_my_child(child_id));
CREATE POLICY activity_logs_update ON activity_logs FOR UPDATE USING (is_my_child(child_id));
CREATE POLICY activity_logs_delete ON activity_logs FOR DELETE USING (is_my_child(child_id));

-- sleep_logs
CREATE POLICY sleep_logs_select ON sleep_logs FOR SELECT USING (is_my_child(child_id));
CREATE POLICY sleep_logs_insert ON sleep_logs FOR INSERT WITH CHECK (is_my_child(child_id));
CREATE POLICY sleep_logs_update ON sleep_logs FOR UPDATE USING (is_my_child(child_id));
CREATE POLICY sleep_logs_delete ON sleep_logs FOR DELETE USING (is_my_child(child_id));

-- diaper_logs
CREATE POLICY diaper_logs_select ON diaper_logs FOR SELECT USING (is_my_child(child_id));
CREATE POLICY diaper_logs_insert ON diaper_logs FOR INSERT WITH CHECK (is_my_child(child_id));
CREATE POLICY diaper_logs_update ON diaper_logs FOR UPDATE USING (is_my_child(child_id));
CREATE POLICY diaper_logs_delete ON diaper_logs FOR DELETE USING (is_my_child(child_id));

-- health_records
CREATE POLICY health_records_select ON health_records FOR SELECT USING (is_my_child(child_id));
CREATE POLICY health_records_insert ON health_records FOR INSERT WITH CHECK (is_my_child(child_id));
CREATE POLICY health_records_update ON health_records FOR UPDATE USING (is_my_child(child_id));
CREATE POLICY health_records_delete ON health_records FOR DELETE USING (is_my_child(child_id));

-- doctor_visits
CREATE POLICY doctor_visits_select ON doctor_visits FOR SELECT USING (is_my_child(child_id));
CREATE POLICY doctor_visits_insert ON doctor_visits FOR INSERT WITH CHECK (is_my_child(child_id));
CREATE POLICY doctor_visits_update ON doctor_visits FOR UPDATE USING (is_my_child(child_id));
CREATE POLICY doctor_visits_delete ON doctor_visits FOR DELETE USING (is_my_child(child_id));

-- medicines
CREATE POLICY medicines_select ON medicines FOR SELECT USING (is_my_child(child_id));
CREATE POLICY medicines_insert ON medicines FOR INSERT WITH CHECK (is_my_child(child_id));
CREATE POLICY medicines_update ON medicines FOR UPDATE USING (is_my_child(child_id));
CREATE POLICY medicines_delete ON medicines FOR DELETE USING (is_my_child(child_id));

-- medicine_logs
CREATE POLICY medicine_logs_select ON medicine_logs FOR SELECT USING (is_my_child(child_id));
CREATE POLICY medicine_logs_insert ON medicine_logs FOR INSERT WITH CHECK (is_my_child(child_id));
CREATE POLICY medicine_logs_update ON medicine_logs FOR UPDATE USING (is_my_child(child_id));
CREATE POLICY medicine_logs_delete ON medicine_logs FOR DELETE USING (is_my_child(child_id));

-- checklist_tasks
CREATE POLICY checklist_tasks_select ON checklist_tasks FOR SELECT USING (is_my_child(child_id));
CREATE POLICY checklist_tasks_insert ON checklist_tasks FOR INSERT WITH CHECK (is_my_child(child_id));
CREATE POLICY checklist_tasks_update ON checklist_tasks FOR UPDATE USING (is_my_child(child_id));
CREATE POLICY checklist_tasks_delete ON checklist_tasks FOR DELETE USING (is_my_child(child_id));

-- checklist_completions
CREATE POLICY checklist_completions_select ON checklist_completions FOR SELECT USING (is_my_child(child_id));
CREATE POLICY checklist_completions_insert ON checklist_completions FOR INSERT WITH CHECK (is_my_child(child_id));
CREATE POLICY checklist_completions_update ON checklist_completions FOR UPDATE USING (is_my_child(child_id));
CREATE POLICY checklist_completions_delete ON checklist_completions FOR DELETE USING (is_my_child(child_id));

-- streaks
CREATE POLICY streaks_select ON streaks FOR SELECT USING (is_my_child(child_id));
CREATE POLICY streaks_insert ON streaks FOR INSERT WITH CHECK (is_my_child(child_id));
CREATE POLICY streaks_update ON streaks FOR UPDATE USING (is_my_child(child_id));

-- flashcard_sets: preset = public read, custom = family only
CREATE POLICY flashcard_sets_select ON flashcard_sets FOR SELECT
  USING (is_preset = true OR (family_id IS NOT NULL AND is_my_family(family_id)));
CREATE POLICY flashcard_sets_insert ON flashcard_sets FOR INSERT WITH CHECK (true);
CREATE POLICY flashcard_sets_update ON flashcard_sets FOR UPDATE
  USING (family_id IS NOT NULL AND is_my_family(family_id));
CREATE POLICY flashcard_sets_delete ON flashcard_sets FOR DELETE
  USING (family_id IS NOT NULL AND is_my_family(family_id));

-- flashcards: inherit from set
CREATE POLICY flashcards_select ON flashcards FOR SELECT USING (true);
CREATE POLICY flashcards_insert ON flashcards FOR INSERT WITH CHECK (true);
CREATE POLICY flashcards_update ON flashcards FOR UPDATE USING (true);
CREATE POLICY flashcards_delete ON flashcards FOR DELETE USING (true);

-- Content tables: public read
CREATE POLICY recipes_select ON recipes FOR SELECT USING (true);
CREATE POLICY recipe_ingredients_select ON recipe_ingredients FOR SELECT USING (true);
CREATE POLICY recipe_steps_select ON recipe_steps FOR SELECT USING (true);
CREATE POLICY recipe_allergens_select ON recipe_allergens FOR SELECT USING (true);
CREATE POLICY activities_select ON activities FOR SELECT USING (true);
CREATE POLICY articles_select ON articles FOR SELECT USING (published = true);
CREATE POLICY milestone_definitions_select ON milestone_definitions FOR SELECT USING (true);
CREATE POLICY vaccines_select ON vaccines FOR SELECT USING (true);
CREATE POLICY supplements_select ON supplements FOR SELECT USING (true);

-- Community: public read, own write
CREATE POLICY questions_select ON questions FOR SELECT USING (true);
CREATE POLICY questions_insert ON questions FOR INSERT WITH CHECK (auth.uid() = author_id);
CREATE POLICY questions_update ON questions FOR UPDATE USING (auth.uid() = author_id);
CREATE POLICY questions_delete ON questions FOR DELETE USING (auth.uid() = author_id);

CREATE POLICY answers_select ON answers FOR SELECT USING (true);
CREATE POLICY answers_insert ON answers FOR INSERT WITH CHECK (auth.uid() = author_id OR author_id IS NULL);
CREATE POLICY answers_update ON answers FOR UPDATE USING (auth.uid() = author_id);
CREATE POLICY answers_delete ON answers FOR DELETE USING (auth.uid() = author_id);

CREATE POLICY votes_select ON votes FOR SELECT USING (true);
CREATE POLICY votes_insert ON votes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY votes_delete ON votes FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY bookmarks_select ON bookmarks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY bookmarks_insert ON bookmarks FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY bookmarks_delete ON bookmarks FOR DELETE USING (auth.uid() = user_id);

-- AI
CREATE POLICY ai_chat_sessions_select ON ai_chat_sessions FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY ai_chat_sessions_insert ON ai_chat_sessions FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY ai_chat_sessions_update ON ai_chat_sessions FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY ai_chat_sessions_delete ON ai_chat_sessions FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY ai_chat_messages_select ON ai_chat_messages FOR SELECT
  USING (EXISTS (SELECT 1 FROM ai_chat_sessions s WHERE s.id = session_id AND s.user_id = auth.uid()));
CREATE POLICY ai_chat_messages_insert ON ai_chat_messages FOR INSERT
  WITH CHECK (EXISTS (SELECT 1 FROM ai_chat_sessions s WHERE s.id = session_id AND s.user_id = auth.uid()));

CREATE POLICY ai_insights_select ON ai_insights FOR SELECT USING (is_my_child(child_id));

-- Notifications
CREATE POLICY notifications_select ON notifications FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY notifications_update ON notifications FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY notifications_delete ON notifications FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY notification_settings_select ON notification_settings FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY notification_settings_insert ON notification_settings FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY notification_settings_update ON notification_settings FOR UPDATE USING (auth.uid() = user_id);

-- ============================================================
-- TRIGGERS: auto-update updated_at
-- ============================================================

CREATE TRIGGER recipes_updated_at BEFORE UPDATE ON recipes FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER articles_updated_at BEFORE UPDATE ON articles FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER food_introductions_updated_at BEFORE UPDATE ON food_introductions FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER shopping_lists_updated_at BEFORE UPDATE ON shopping_lists FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER questions_updated_at BEFORE UPDATE ON questions FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER ai_chat_sessions_updated_at BEFORE UPDATE ON ai_chat_sessions FOR EACH ROW EXECUTE FUNCTION update_updated_at();
CREATE TRIGGER streaks_updated_at BEFORE UPDATE ON streaks FOR EACH ROW EXECUTE FUNCTION update_updated_at();
