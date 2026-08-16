// Database types — generated from initial_schema.sql
// Keep in sync with Supabase migrations

// ─── Enums ───────────────────────────────────────────────
export type Gender = "male" | "female";
export type FamilyRole = "owner" | "co_parent" | "grandparent";
export type BirthType = "natural" | "c_section";
export type FeedingMethod = "breast" | "formula" | "mixed";
export type BreastSide = "left" | "right" | "both";
export type MealType = "breakfast" | "lunch" | "dinner" | "snack";
export type WeaningMethod = "traditional" | "blw" | "japanese";
export type FoodAmount = "none" | "little" | "moderate" | "much" | "all";
export type FoodReaction = "like" | "neutral" | "dislike";
export type BottleMilkType = "expressed_breast" | "formula";
export type MilkTemperature = "warm" | "cool" | "cold";
export type DrinkType = "water" | "juice" | "broth";
export type SleepType = "night" | "nap";
export type SleepQuality = "good" | "normal" | "hard" | "fussy";
export type SleepPlace = "crib" | "bed" | "cradle" | "carrier" | "stroller";
export type DiaperType = "wet" | "dirty" | "both";
export type StoolColor = "yellow" | "green" | "brown" | "black" | "white" | "red";
export type StoolConsistency = "liquid" | "soft" | "hard" | "seedy";
export type Severity = "mild" | "moderate" | "severe";
export type AllergySeverity = "mild" | "moderate" | "severe" | "anaphylaxis";
export type VaccinationStatus = "upcoming" | "done" | "overdue" | "skipped";
export type VaccineType = "free" | "paid";
export type MedicineFrequency = "once_daily" | "twice_daily" | "three_daily" | "as_needed";
export type IntakeStatus = "taken" | "missed" | "postponed";
export type DevArea = "gross_motor" | "fine_motor" | "language" | "cognitive" | "social_emotional" | "sensory";
export type Difficulty = "easy" | "medium" | "hard";
export type TaskType = "auto" | "recurring" | "one_time";
export type TaskSource = "supplement" | "medicine" | "feeding" | "activity" | "learning" | "custom" | "vaccination" | "doctor_visit";
export type Recurrence = "daily" | "weekdays" | "weekends" | "custom_days" | "interval";
export type AllergenGroup = "milk" | "egg" | "peanut" | "soy" | "wheat" | "shellfish" | "fish" | "tree_nut";
export type FoodIntroStatus = "testing" | "safe" | "allergic" | "pending";

// ─── Row Types ───────────────────────────────────────────

export interface Profile {
  id: string;
  display_name: string;
  role_label: string | null;
  avatar_url: string | null;
  pin_hash: string | null;
  push_token: string | null;
  quiet_hours_start: string | null;
  quiet_hours_end: string | null;
  created_at: string;
  updated_at: string;
}

export interface Family {
  id: string;
  name: string;
  invite_code: string | null;
  created_at: string;
}

export interface FamilyMember {
  id: string;
  family_id: string;
  user_id: string;
  role: FamilyRole;
  joined_at: string;
  // joined via select with profile
  profiles?: Profile;
}

export interface Child {
  id: string;
  family_id: string;
  name: string;
  date_of_birth: string;
  gender: Gender;
  avatar_url: string | null;
  birth_weight_g: number | null;
  birth_height_cm: number | null;
  birth_head_circ_cm: number | null;
  birth_type: BirthType | null;
  gestational_weeks: number | null;
  feeding_method: FeedingMethod | null;
  weaning_method: WeaningMethod | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Supplement {
  id: string;
  name: string;
  description: string | null;
  default_dose: string | null;
  recommended_start_month: number | null;
  dose_by_weight: boolean;
  notes: string | null;
  sort_order: number;
  is_preset: boolean;
}

export interface ChildSupplement {
  id: string;
  child_id: string;
  supplement_id: string;
  is_active: boolean;
  custom_dose: string | null;
  reminder_times: string[] | null;
  started_at: string | null;
  stopped_at: string | null;
  notes: string | null;
  // joined
  supplements?: Supplement;
}

export interface SupplementLog {
  id: string;
  child_id: string;
  supplement_id: string;
  date: string;
  status: IntakeStatus;
  time_taken: string | null;
  logged_by: string | null;
  created_at: string;
}

export interface ChecklistTask {
  id: string;
  child_id: string;
  created_by: string | null;
  title: string;
  task_type: TaskType;
  task_source: TaskSource | null;
  source_id: string | null;
  scheduled_time: string | null;
  recurrence: Recurrence | null;
  recurrence_days: number[] | null;
  one_time_date: string | null;
  reminder_minutes_before: number | null;
  notes: string | null;
  is_active: boolean;
  sort_order: number;
  created_at: string;
}

export interface ChecklistCompletion {
  id: string;
  task_id: string;
  child_id: string;
  date: string;
  completed: boolean;
  completed_at: string | null;
  completed_by: string | null;
  linked_log_id: string | null;
  linked_log_type: string | null;
  notes: string | null;
}

export interface Streak {
  id: string;
  child_id: string;
  current_streak: number;
  longest_streak: number;
  last_completed_date: string | null;
  updated_at: string;
}

export interface FeedingLog {
  id: string;
  child_id: string;
  logged_by: string | null;
  type: "breast" | "bottle" | "solid" | "drink";
  started_at: string;
  breast_side: BreastSide | null;
  duration_min: number | null;
  amount_ml: number | null;
  milk_type: BottleMilkType | null;
  formula_brand: string | null;
  temperature: MilkTemperature | null;
  finished: boolean | null;
  meal: MealType | null;
  food_items: unknown | null;
  food_amount: FoodAmount | null;
  food_reaction: FoodReaction | null;
  has_allergy_reaction: boolean;
  allergy_description: string | null;
  photo_url: string | null;
  drink_type: DrinkType | null;
  notes: string | null;
  created_at: string;
}

export interface SleepLog {
  id: string;
  child_id: string;
  started_at: string;
  ended_at: string | null;
  sleep_type: SleepType;
  quality: SleepQuality | null;
  place: SleepPlace | null;
  notes: string | null;
  logged_by: string | null;
  created_at: string;
}

export interface DiaperLog {
  id: string;
  child_id: string;
  time: string;
  diaper_type: DiaperType;
  stool_color: StoolColor | null;
  stool_consistency: StoolConsistency | null;
  photo_url: string | null;
  notes: string | null;
  logged_by: string | null;
  created_at: string;
}

// ─── Sprint 3: Growth, Milestones, Vaccination, Health ───

export interface GrowthRecord {
  id: string;
  child_id: string;
  recorded_by: string | null;
  date: string;
  weight_g: number | null;
  height_cm: number | null;
  head_circ_cm: number | null;
  notes: string | null;
  created_at: string;
}

export interface MilestoneDefinition {
  id: string;
  name: string;
  description: string | null;
  dev_area: DevArea;
  expected_month_min: number;
  expected_month_max: number;
  sort_order: number;
  source: string | null;
}

export interface ChildMilestone {
  id: string;
  child_id: string;
  milestone_id: string;
  achieved: boolean;
  achieved_date: string | null;
  notes: string | null;
  created_at: string;
  // joined
  milestone_definitions?: MilestoneDefinition;
}

export interface Vaccine {
  id: string;
  name: string;
  description: string | null;
  vaccine_type: VaccineType;
  dose_number: number;
  scheduled_month: number;
  notes: string | null;
  sort_order: number;
}

export interface VaccinationRecord {
  id: string;
  child_id: string;
  vaccine_id: string;
  status: VaccinationStatus;
  scheduled_date: string | null;
  actual_date: string | null;
  batch_number: string | null;
  location: string | null;
  reaction: string | null;
  notes: string | null;
  created_at: string;
  // joined
  vaccines?: Vaccine;
}

export interface HealthRecord {
  id: string;
  child_id: string;
  date: string;
  symptoms: string[] | null;
  temperature_c: number | null;
  severity: Severity | null;
  photo_url: string | null;
  notes: string | null;
  logged_by: string | null;
  created_at: string;
}

export interface DoctorVisit {
  id: string;
  child_id: string;
  visit_date: string;
  doctor_name: string | null;
  facility: string | null;
  reason: string | null;
  diagnosis: string | null;
  prescription: string | null;
  prescription_photo_url: string | null;
  test_results: string | null;
  test_photo_url: string | null;
  follow_up_date: string | null;
  notes: string | null;
  created_at: string;
}

export interface Medicine {
  id: string;
  child_id: string;
  name: string;
  dosage: string | null;
  frequency: MedicineFrequency;
  reminder_times: string[] | null;
  start_date: string;
  end_date: string | null;
  is_active: boolean;
  doctor_visit_id: string | null;
  notes: string | null;
  created_at: string;
}

export interface MedicineLog {
  id: string;
  child_id: string;
  medicine_id: string;
  date: string;
  status: IntakeStatus;
  time_taken: string | null;
  logged_by: string | null;
  created_at: string;
}

// ─── Sprint 4: Recipes, Food Intro, Activities, AI Chat ──

export interface Recipe {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  age_month_min: number;
  age_month_max: number;
  weaning_method: WeaningMethod | null;
  meal_type: MealType | null;
  food_group: string | null;
  cook_time_min: number | null;
  difficulty: Difficulty | null;
  calories: number | null;
  protein_g: number | null;
  fat_g: number | null;
  carb_g: number | null;
  iron_mg: number | null;
  calcium_mg: number | null;
  tips: string | null;
  source: string | null;
  created_at: string;
  // joined
  recipe_ingredients?: RecipeIngredient[];
  recipe_steps?: RecipeStep[];
  recipe_allergens?: RecipeAllergen[];
}

export interface RecipeIngredient {
  id: string;
  recipe_id: string;
  name: string;
  amount: string | null;
  sort_order: number;
}

export interface RecipeStep {
  id: string;
  recipe_id: string;
  step_number: number;
  instruction: string;
  image_url: string | null;
}

export interface RecipeAllergen {
  id: string;
  recipe_id: string;
  allergen: AllergenGroup;
}

export interface ChildAllergy {
  id: string;
  child_id: string;
  allergen: AllergenGroup | null;
  custom_allergen: string | null;
  severity: AllergySeverity | null;
  discovered_date: string | null;
  notes: string | null;
  created_at: string;
}

export interface FoodIntroduction {
  id: string;
  child_id: string;
  food_name: string;
  started_date: string;
  status: FoodIntroStatus;
  reaction_type: string | null;
  reaction_severity: Severity | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Activity {
  id: string;
  title: string;
  description: string | null;
  age_month_min: number;
  age_month_max: number;
  dev_area: DevArea;
  difficulty: Difficulty | null;
  duration_min: number | null;
  material_need: "none" | "household" | "purchase" | null;
  materials: string[] | null;
  instructions: unknown | null;
  benefits: string | null;
  tips: string | null;
  source: string | null;
  image_url: string | null;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  child_id: string;
  activity_id: string | null;
  activity_name: string;
  date: string;
  duration_min: number | null;
  rating: number | null;
  notes: string | null;
  logged_by: string | null;
  created_at: string;
}

export interface Article {
  id: string;
  title: string;
  slug: string | null;
  content: string;
  summary: string | null;
  category: string | null;
  tags: string[] | null;
  age_month_min: number | null;
  age_month_max: number | null;
  image_url: string | null;
  read_time_min: number | null;
  published: boolean;
  created_at: string;
}

export interface FlashcardSet {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
  age_month_min: number | null;
  age_month_max: number | null;
  method: "montessori" | "glenn_doman" | "reggio_emilia" | "shichida" | null;
  is_preset: boolean;
  family_id: string | null;
  card_count: number;
  image_url: string | null;
  created_at: string;
}

export interface Flashcard {
  id: string;
  set_id: string;
  front_text: string | null;
  front_image_url: string | null;
  back_text: string | null;
  back_image_url: string | null;
  audio_url: string | null;
  sort_order: number;
}

export interface AiChatSession {
  id: string;
  user_id: string;
  child_id: string | null;
  title: string | null;
  created_at: string;
  updated_at: string;
}

export interface AiChatMessage {
  id: string;
  session_id: string;
  role: "user" | "assistant";
  content: string;
  citations: unknown | null;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  child_id: string | null;
  type: string;
  title: string;
  body: string;
  data: unknown | null;
  read: boolean;
  push_sent: boolean;
  scheduled_at: string | null;
  created_at: string;
}

export interface NotificationSettings {
  id: string;
  user_id: string;
  vaccination: boolean;
  supplement: boolean;
  medicine: boolean;
  milestone: boolean;
  weekly_insight: boolean;
  daily_checklist: boolean;
  streak_reminder: boolean;
  community: boolean;
}

// ─── Sprint 5: Community Q&A, Shopping List ─────────────

export type VoteValue = 1 | -1;

export interface Question {
  id: string;
  author_id: string;
  title: string;
  body: string;
  tags: string[] | null;
  child_age_months: number | null;
  answer_count: number;
  vote_count: number;
  is_closed: boolean;
  created_at: string;
  updated_at: string;
  // joined
  profiles?: Pick<Profile, "id" | "display_name" | "avatar_url">;
  answers?: Answer[];
  bookmarks?: Bookmark[];
}

export interface Answer {
  id: string;
  question_id: string;
  author_id: string | null;
  body: string;
  is_ai: boolean;
  citations: unknown | null;
  vote_count: number;
  created_at: string;
  // joined
  profiles?: Pick<Profile, "id" | "display_name" | "avatar_url">;
  votes?: Vote[];
}

export interface Vote {
  id: string;
  user_id: string;
  answer_id: string;
  value: VoteValue;
  created_at: string;
}

export interface Bookmark {
  id: string;
  user_id: string;
  question_id: string;
  created_at: string;
}

export interface MealPlan {
  id: string;
  child_id: string;
  week_start: string;
  plan_data: unknown;
  nutrition_summary: unknown | null;
  generated_by: string;
  created_at: string;
}

export interface ShoppingList {
  id: string;
  family_id: string;
  title: string | null;
  items: ShoppingItem[] | null;
  meal_plan_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface ShoppingItem {
  name: string;
  quantity?: string;
  unit?: string;
  checked: boolean;
  category?: string;
}
