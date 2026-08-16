# Data Model — HaBaNa BabyCare

> Cập nhật: 2026-03-16
> Database: PostgreSQL (Supabase)
> Tất cả bảng đều có RLS (Row Level Security)

---

## 1. Entity Relationship Diagram (Text)

```
auth.users (Supabase Auth)
    │ 1
    ▼
profiles ──────────┐
    │ N             │
    ▼               │
family_members ─── families
    │                 │ 1
    │                 ▼
    │              children ──────────────────────────────────┐
    │                 │ 1                                      │
    │                 ├──▶ growth_records                      │
    │                 ├──▶ milestones (child ↔ milestone_defs) │
    │                 ├──▶ vaccination_records (↔ vaccines)    │
    │                 ├──▶ child_supplements (↔ supplements)   │
    │                 ├──▶ supplement_logs                     │
    │                 ├──▶ sleep_logs                          │
    │                 ├──▶ feeding_logs                        │
    │                 ├──▶ diaper_logs                         │
    │                 ├──▶ health_records                      │
    │                 ├──▶ health_symptoms (↔ health_records)  │
    │                 ├──▶ doctor_visits                       │
    │                 ├──▶ medicines                           │
    │                 ├──▶ medicine_logs                       │
    │                 ├──▶ activity_logs (↔ activities)        │
    │                 ├──▶ child_allergies                     │
    │                 ├──▶ food_introductions                  │
    │                 ├──▶ checklist_tasks                     │
    │                 ├──▶ checklist_completions               │
    │                 ├──▶ meal_plans                          │
    │                 └──▶ ai_chat_sessions                    │
    │
    │  Content (global, không thuộc family):
    ├──▶ recipes ──▶ recipe_ingredients
    │            ──▶ recipe_steps
    │            ──▶ recipe_allergens
    ├──▶ activities
    ├──▶ articles
    ├──▶ flashcard_sets ──▶ flashcards
    ├──▶ vaccines (seed)
    ├──▶ supplements (seed)
    ├──▶ milestone_definitions (seed)
    │
    │  Community:
    └──▶ questions ──▶ answers ──▶ votes
                               ──▶ bookmarks
```

---

## 2. Quy ước

| Quy ước | Chi tiết |
|---------|----------|
| Primary key | `id uuid DEFAULT gen_random_uuid()` |
| Timestamps | `created_at timestamptz DEFAULT now()`, `updated_at timestamptz DEFAULT now()` |
| Soft delete | Không dùng — hard delete (dự án nội bộ, đơn giản hơn) |
| Naming | snake_case, bảng số nhiều (families, children...) |
| FK | `[table]_id` — VD: `child_id`, `family_id` |
| Enums | PostgreSQL enum types |
| User ref | `user_id uuid REFERENCES auth.users(id)` |
| RLS | Tất cả bảng bật RLS, policy filter qua family membership |

---

## 3. Enum Types

```sql
-- Giới tính
CREATE TYPE gender AS ENUM ('male', 'female');

-- Vai trò gia đình
CREATE TYPE family_role AS ENUM ('owner', 'co_parent', 'grandparent');

-- Hình thức sinh
CREATE TYPE birth_type AS ENUM ('natural', 'c_section');

-- Hình thức nuôi
CREATE TYPE feeding_method AS ENUM ('breast', 'formula', 'mixed');

-- Bên bú mẹ
CREATE TYPE breast_side AS ENUM ('left', 'right', 'both');

-- Loại bữa ăn
CREATE TYPE meal_type AS ENUM ('breakfast', 'lunch', 'dinner', 'snack');

-- Phương pháp ăn dặm
CREATE TYPE weaning_method AS ENUM ('traditional', 'blw', 'japanese');

-- Lượng ăn
CREATE TYPE food_amount AS ENUM ('none', 'little', 'moderate', 'much', 'all');

-- Phản ứng với đồ ăn
CREATE TYPE food_reaction AS ENUM ('like', 'neutral', 'dislike');

-- Loại sữa bình
CREATE TYPE bottle_milk_type AS ENUM ('expressed_breast', 'formula');

-- Nhiệt độ sữa
CREATE TYPE milk_temperature AS ENUM ('warm', 'cool', 'cold');

-- Loại nước uống
CREATE TYPE drink_type AS ENUM ('water', 'juice', 'broth');

-- Loại giấc ngủ
CREATE TYPE sleep_type AS ENUM ('night', 'nap');

-- Chất lượng giấc ngủ
CREATE TYPE sleep_quality AS ENUM ('good', 'normal', 'hard', 'fussy');

-- Nơi ngủ
CREATE TYPE sleep_place AS ENUM ('crib', 'bed', 'cradle', 'carrier', 'stroller');

-- Loại tã
CREATE TYPE diaper_type AS ENUM ('wet', 'dirty', 'both');

-- Màu phân
CREATE TYPE stool_color AS ENUM ('yellow', 'green', 'brown', 'black', 'white', 'red');

-- Kết cấu phân
CREATE TYPE stool_consistency AS ENUM ('liquid', 'soft', 'hard', 'seedy');

-- Mức độ triệu chứng
CREATE TYPE severity AS ENUM ('mild', 'moderate', 'severe');

-- Mức độ dị ứng
CREATE TYPE allergy_severity AS ENUM ('mild', 'moderate', 'severe', 'anaphylaxis');

-- Trạng thái tiêm chủng
CREATE TYPE vaccination_status AS ENUM ('upcoming', 'done', 'overdue', 'skipped');

-- Loại vaccine
CREATE TYPE vaccine_type AS ENUM ('free', 'paid');

-- Tần suất uống thuốc
CREATE TYPE medicine_frequency AS ENUM ('once_daily', 'twice_daily', 'three_daily', 'as_needed');

-- Trạng thái log (supplement/medicine)
CREATE TYPE intake_status AS ENUM ('taken', 'missed', 'postponed');

-- Lĩnh vực phát triển
CREATE TYPE dev_area AS ENUM ('gross_motor', 'fine_motor', 'language', 'cognitive', 'social_emotional', 'sensory');

-- Độ khó
CREATE TYPE difficulty AS ENUM ('easy', 'medium', 'hard');

-- Loại dụng cụ hoạt động
CREATE TYPE material_need AS ENUM ('none', 'household', 'purchase');

-- Loại checklist task
CREATE TYPE task_type AS ENUM ('auto', 'recurring', 'one_time');

-- Nguồn task tự động
CREATE TYPE task_source AS ENUM ('supplement', 'medicine', 'feeding', 'activity', 'learning', 'custom', 'vaccination', 'doctor_visit');

-- Lặp lại
CREATE TYPE recurrence AS ENUM ('daily', 'weekdays', 'weekends', 'custom_days', 'interval');

-- Nhóm dị ứng
CREATE TYPE allergen_group AS ENUM ('milk', 'egg', 'peanut', 'soy', 'wheat', 'shellfish', 'fish', 'tree_nut');

-- Phương pháp giáo dục
CREATE TYPE education_method AS ENUM ('montessori', 'glenn_doman', 'reggio_emilia', 'shichida');

-- Trạng thái giới thiệu thực phẩm
CREATE TYPE food_intro_status AS ENUM ('testing', 'safe', 'allergic', 'pending');
```

---

## 4. Tables — Core (Auth & Family)

### 4.1 profiles
Mở rộng từ `auth.users`, lưu thêm thông tin cá nhân.

| Column | Type | Constraint | Ghi chú |
|--------|------|-----------|---------|
| id | uuid | PK, FK → auth.users(id) ON DELETE CASCADE | Cùng ID với auth user |
| display_name | text | NOT NULL | Tên hiển thị |
| role_label | text | | "Mẹ", "Bố", "Ông", "Bà" |
| avatar_url | text | | URL ảnh đại diện (Supabase Storage) |
| pin_hash | text | | Hash PIN 6 số |
| push_token | text | | Expo push notification token |
| quiet_hours_start | time | DEFAULT '22:00' | Bắt đầu không nhận push |
| quiet_hours_end | time | DEFAULT '06:00' | Kết thúc quiet hours |

### 4.2 families

| Column | Type | Constraint |
|--------|------|-----------|
| id | uuid | PK |
| name | text | NOT NULL — "Gia đình Hà" |
| invite_code | text | UNIQUE — mã mời 8 ký tự |
| created_at | timestamptz | DEFAULT now() |

### 4.3 family_members
Bảng nối N:N giữa profiles và families.

| Column | Type | Constraint |
|--------|------|-----------|
| id | uuid | PK |
| family_id | uuid | FK → families, NOT NULL |
| user_id | uuid | FK → auth.users, NOT NULL |
| role | family_role | NOT NULL |
| joined_at | timestamptz | DEFAULT now() |
| **UNIQUE** | | (family_id, user_id) |

### 4.4 children

| Column | Type | Constraint | Ghi chú |
|--------|------|-----------|---------|
| id | uuid | PK | |
| family_id | uuid | FK → families, NOT NULL | |
| name | text | NOT NULL | Tên/nickname bé |
| date_of_birth | date | NOT NULL | Tính tuổi tự động |
| gender | gender | NOT NULL | |
| avatar_url | text | | Ảnh bé |
| birth_weight_g | int | | Cân nặng lúc sinh (gram) |
| birth_height_cm | numeric(4,1) | | Chiều cao lúc sinh |
| birth_head_circ_cm | numeric(4,1) | | Chu vi đầu lúc sinh |
| birth_type | birth_type | | Sinh thường / mổ |
| gestational_weeks | int | | Tuần thai (NULL = đủ tháng) |
| feeding_method | feeding_method | | Bú mẹ / bình / kết hợp |
| weaning_method | weaning_method | | Phương pháp ăn dặm |
| notes | text | | Ghi chú thêm |
| created_at | timestamptz | DEFAULT now() | |
| updated_at | timestamptz | DEFAULT now() | |

---

## 5. Tables — Module 1: Growth Tracker

### 5.1 growth_records

| Column | Type | Constraint | Ghi chú |
|--------|------|-----------|---------|
| id | uuid | PK | |
| child_id | uuid | FK → children, NOT NULL | |
| recorded_by | uuid | FK → auth.users | Ai nhập |
| date | date | NOT NULL | Ngày đo |
| weight_g | int | | Cân nặng (gram) |
| height_cm | numeric(4,1) | | Chiều cao (cm) |
| head_circ_cm | numeric(4,1) | | Chu vi đầu (cm) |
| notes | text | | |
| created_at | timestamptz | DEFAULT now() | |
| **UNIQUE** | | (child_id, date) | 1 record/ngày |

### 5.2 milestone_definitions (Seed data — global)

| Column | Type | Constraint | Ghi chú |
|--------|------|-----------|---------|
| id | uuid | PK | |
| name | text | NOT NULL | "Lẫy", "Bò", "Từ đầu tiên" |
| description | text | | Mô tả chi tiết |
| dev_area | dev_area | NOT NULL | Lĩnh vực phát triển |
| expected_month_min | int | NOT NULL | Tháng bắt đầu kỳ vọng |
| expected_month_max | int | NOT NULL | Tháng tối đa (red flag nếu quá) |
| sort_order | int | NOT NULL | Thứ tự hiển thị |
| source | text | | "WHO", "CDC" |

### 5.3 child_milestones

| Column | Type | Constraint |
|--------|------|-----------|
| id | uuid | PK |
| child_id | uuid | FK → children, NOT NULL |
| milestone_id | uuid | FK → milestone_definitions, NOT NULL |
| achieved | boolean | DEFAULT false |
| achieved_date | date | |
| notes | text | |
| created_at | timestamptz | DEFAULT now() |
| **UNIQUE** | | (child_id, milestone_id) |

### 5.4 vaccines (Seed data — global)

| Column | Type | Constraint |
|--------|------|-----------|
| id | uuid | PK |
| name | text | NOT NULL — "BCG", "DPT-VGB-Hib" |
| description | text | |
| vaccine_type | vaccine_type | NOT NULL — free/paid |
| dose_number | int | NOT NULL — mũi thứ mấy |
| scheduled_month | int | NOT NULL — tháng tuổi tiêm |
| notes | text | |
| sort_order | int | |

### 5.5 vaccination_records

| Column | Type | Constraint |
|--------|------|-----------|
| id | uuid | PK |
| child_id | uuid | FK → children, NOT NULL |
| vaccine_id | uuid | FK → vaccines, NOT NULL |
| status | vaccination_status | DEFAULT 'upcoming' |
| scheduled_date | date | Tự tính từ DOB + vaccine.scheduled_month |
| actual_date | date | Ngày tiêm thực tế |
| batch_number | text | Số lô |
| location | text | Nơi tiêm |
| reaction | text | Phản ứng sau tiêm |
| notes | text | |
| created_at | timestamptz | DEFAULT now() |
| **UNIQUE** | | (child_id, vaccine_id) |

### 5.6 supplements (Seed data — global)

| Column | Type | Constraint |
|--------|------|-----------|
| id | uuid | PK |
| name | text | NOT NULL — "Vitamin D3", "DHA" |
| description | text | |
| default_dose | text | "400 IU/ngày" |
| recommended_start_month | int | Tháng bắt đầu khuyến nghị |
| dose_by_weight | boolean | DEFAULT false — liều theo cân nặng? |
| notes | text | |
| sort_order | int | |
| is_preset | boolean | DEFAULT true — có sẵn hay user tạo |

### 5.7 child_supplements
Bé nào đang dùng supplement nào.

| Column | Type | Constraint |
|--------|------|-----------|
| id | uuid | PK |
| child_id | uuid | FK → children, NOT NULL |
| supplement_id | uuid | FK → supplements, NOT NULL |
| is_active | boolean | DEFAULT true |
| custom_dose | text | Override liều mặc định |
| reminder_times | time[] | Giờ nhắc nhở — mảng, VD: {'08:00', '20:00'} |
| started_at | date | |
| stopped_at | date | |
| notes | text | |
| **UNIQUE** | | (child_id, supplement_id) |

### 5.8 supplement_logs

| Column | Type | Constraint |
|--------|------|-----------|
| id | uuid | PK |
| child_id | uuid | FK → children, NOT NULL |
| supplement_id | uuid | FK → supplements, NOT NULL |
| date | date | NOT NULL |
| status | intake_status | NOT NULL — taken/missed/postponed |
| time_taken | timestamptz | Giờ uống thực tế |
| logged_by | uuid | FK → auth.users |
| created_at | timestamptz | DEFAULT now() |
| **UNIQUE** | | (child_id, supplement_id, date) |

---

## 6. Tables — Module 2: Nutrition

### 6.1 recipes (Content — global)

| Column | Type | Constraint |
|--------|------|-----------|
| id | uuid | PK |
| title | text | NOT NULL |
| description | text | |
| image_url | text | |
| age_month_min | int | NOT NULL |
| age_month_max | int | NOT NULL |
| weaning_method | weaning_method | |
| meal_type | meal_type | |
| food_group | text | "starch", "protein", "vegetable"... |
| cook_time_min | int | Thời gian nấu (phút) |
| difficulty | difficulty | |
| calories | int | Ước tính kcal |
| protein_g | numeric(5,1) | |
| fat_g | numeric(5,1) | |
| carb_g | numeric(5,1) | |
| iron_mg | numeric(5,2) | |
| calcium_mg | numeric(5,1) | |
| tips | text | Mẹo nấu |
| source | text | Nguồn tham khảo |
| version | int | DEFAULT 1 |
| created_at | timestamptz | DEFAULT now() |
| updated_at | timestamptz | DEFAULT now() |

### 6.2 recipe_ingredients

| Column | Type | Constraint |
|--------|------|-----------|
| id | uuid | PK |
| recipe_id | uuid | FK → recipes, NOT NULL, ON DELETE CASCADE |
| name | text | NOT NULL — "Bí đỏ" |
| amount | text | "100g", "1 quả" |
| sort_order | int | |

### 6.3 recipe_steps

| Column | Type | Constraint |
|--------|------|-----------|
| id | uuid | PK |
| recipe_id | uuid | FK → recipes, NOT NULL, ON DELETE CASCADE |
| step_number | int | NOT NULL |
| instruction | text | NOT NULL |
| image_url | text | |

### 6.4 recipe_allergens

| Column | Type | Constraint |
|--------|------|-----------|
| id | uuid | PK |
| recipe_id | uuid | FK → recipes, NOT NULL, ON DELETE CASCADE |
| allergen | allergen_group | NOT NULL |
| **UNIQUE** | | (recipe_id, allergen) |

### 6.5 child_allergies
Dị ứng đã biết của bé.

| Column | Type | Constraint |
|--------|------|-----------|
| id | uuid | PK |
| child_id | uuid | FK → children, NOT NULL |
| allergen | allergen_group | Nếu thuộc 8 nhóm chính |
| custom_allergen | text | Nếu là dị ứng khác |
| severity | allergy_severity | |
| discovered_date | date | |
| notes | text | |
| created_at | timestamptz | DEFAULT now() |

### 6.6 food_introductions
Lịch giới thiệu thực phẩm mới (3-day rule).

| Column | Type | Constraint |
|--------|------|-----------|
| id | uuid | PK |
| child_id | uuid | FK → children, NOT NULL |
| food_name | text | NOT NULL — "Bí đỏ", "Thịt gà" |
| started_date | date | NOT NULL |
| status | food_intro_status | DEFAULT 'testing' |
| reaction_type | text | Mô tả phản ứng (nếu có) |
| reaction_severity | severity | |
| notes | text | |
| created_at | timestamptz | DEFAULT now() |
| updated_at | timestamptz | DEFAULT now() |

### 6.7 feeding_logs

| Column | Type | Constraint | Ghi chú |
|--------|------|-----------|---------|
| id | uuid | PK | |
| child_id | uuid | FK → children, NOT NULL | |
| logged_by | uuid | FK → auth.users | |
| type | text | NOT NULL — 'breast', 'bottle', 'solid', 'drink' | Phân biệt loại |
| started_at | timestamptz | NOT NULL | Thời gian |
| **— Bú mẹ —** | | | |
| breast_side | breast_side | | Trái/Phải/Cả hai |
| duration_min | int | | Thời lượng bú (phút) |
| **— Bú bình —** | | | |
| amount_ml | int | | ml |
| milk_type | bottle_milk_type | | Sữa mẹ vắt / công thức |
| formula_brand | text | | Tên thương hiệu sữa |
| temperature | milk_temperature | | |
| finished | boolean | | Uống hết? |
| **— Ăn dặm —** | | | |
| meal | meal_type | | Sáng/trưa/chiều/phụ |
| food_items | jsonb | | [{name, recipe_id?, amount_g?}] |
| food_amount | food_amount | | Enum lượng ăn |
| food_reaction | food_reaction | | Thích/bình thường/không thích |
| has_allergy_reaction | boolean | DEFAULT false | |
| allergy_description | text | | |
| photo_url | text | | Ảnh bữa ăn |
| **— Nước —** | | | |
| drink_type | drink_type | | Nước lọc/ép/hầm |
| **— Chung —** | | | |
| notes | text | | |
| created_at | timestamptz | DEFAULT now() | |

### 6.8 meal_plans

| Column | Type | Constraint |
|--------|------|-----------|
| id | uuid | PK |
| child_id | uuid | FK → children, NOT NULL |
| week_start | date | NOT NULL — Thứ 2 đầu tuần |
| plan_data | jsonb | NOT NULL — [{day, meals: [{meal_type, recipe_id, title}]}] |
| nutrition_summary | jsonb | Tổng dinh dưỡng mỗi ngày |
| generated_by | text | 'ai' / 'manual' |
| created_at | timestamptz | DEFAULT now() |
| **UNIQUE** | | (child_id, week_start) |

### 6.9 shopping_lists

| Column | Type | Constraint |
|--------|------|-----------|
| id | uuid | PK |
| family_id | uuid | FK → families, NOT NULL |
| title | text | "Tuần 20/03 - Bé Hà" |
| items | jsonb | [{name, category, checked, shopee_keyword?}] |
| meal_plan_id | uuid | FK → meal_plans |
| created_at | timestamptz | DEFAULT now() |
| updated_at | timestamptz | DEFAULT now() |

---

## 7. Tables — Module 3 & 4: Activities & Learning

### 7.1 activities (Content — global)

| Column | Type | Constraint |
|--------|------|-----------|
| id | uuid | PK |
| title | text | NOT NULL |
| description | text | |
| age_month_min | int | NOT NULL |
| age_month_max | int | NOT NULL |
| dev_area | dev_area | NOT NULL |
| difficulty | difficulty | |
| duration_min | int | Thời lượng khuyến nghị |
| material_need | material_need | |
| materials | text[] | Danh sách dụng cụ |
| instructions | jsonb | [{step, text, image_url?}] |
| benefits | text | Kỹ năng phát triển |
| tips | text | |
| source | text | |
| image_url | text | |
| version | int | DEFAULT 1 |
| created_at | timestamptz | DEFAULT now() |

### 7.2 activity_logs

| Column | Type | Constraint |
|--------|------|-----------|
| id | uuid | PK |
| child_id | uuid | FK → children, NOT NULL |
| activity_id | uuid | FK → activities | NULL nếu custom activity |
| activity_name | text | NOT NULL — tên (copy hoặc tự nhập) |
| date | date | NOT NULL |
| duration_min | int | |
| rating | int | CHECK (1-5) |
| notes | text | |
| logged_by | uuid | FK → auth.users |
| created_at | timestamptz | DEFAULT now() |

### 7.3 articles (Content — global)

| Column | Type | Constraint |
|--------|------|-----------|
| id | uuid | PK |
| title | text | NOT NULL |
| slug | text | UNIQUE |
| content | text | NOT NULL — Markdown |
| summary | text | Tóm tắt 1-2 câu |
| category | text | "nutrition", "sleep", "development"... |
| tags | text[] | |
| age_month_min | int | |
| age_month_max | int | |
| image_url | text | |
| citations | jsonb | [{title, url, source}] |
| read_time_min | int | |
| published | boolean | DEFAULT false |
| version | int | DEFAULT 1 |
| created_at | timestamptz | DEFAULT now() |
| updated_at | timestamptz | DEFAULT now() |

### 7.4 flashcard_sets

| Column | Type | Constraint |
|--------|------|-----------|
| id | uuid | PK |
| title | text | NOT NULL — "Động vật", "Màu sắc" |
| description | text | |
| category | text | |
| age_month_min | int | |
| age_month_max | int | |
| method | education_method | |
| is_preset | boolean | DEFAULT true — có sẵn hay user tạo |
| family_id | uuid | FK → families — NULL nếu preset (global) |
| card_count | int | DEFAULT 0 |
| image_url | text | Cover image |
| created_at | timestamptz | DEFAULT now() |

### 7.5 flashcards

| Column | Type | Constraint |
|--------|------|-----------|
| id | uuid | PK |
| set_id | uuid | FK → flashcard_sets, NOT NULL, ON DELETE CASCADE |
| front_text | text | Mặt trước |
| front_image_url | text | |
| back_text | text | Mặt sau |
| back_image_url | text | |
| audio_url | text | Phát âm |
| sort_order | int | |

---

## 8. Tables — Module 5: Health Care

### 8.1 sleep_logs

| Column | Type | Constraint |
|--------|------|-----------|
| id | uuid | PK |
| child_id | uuid | FK → children, NOT NULL |
| started_at | timestamptz | NOT NULL |
| ended_at | timestamptz | NULL nếu đang ngủ |
| sleep_type | sleep_type | NOT NULL |
| quality | sleep_quality | |
| place | sleep_place | |
| notes | text | |
| logged_by | uuid | FK → auth.users |
| created_at | timestamptz | DEFAULT now() |

### 8.2 diaper_logs

| Column | Type | Constraint |
|--------|------|-----------|
| id | uuid | PK |
| child_id | uuid | FK → children, NOT NULL |
| time | timestamptz | NOT NULL |
| diaper_type | diaper_type | NOT NULL |
| stool_color | stool_color | |
| stool_consistency | stool_consistency | |
| photo_url | text | |
| notes | text | |
| logged_by | uuid | FK → auth.users |
| created_at | timestamptz | DEFAULT now() |

### 8.3 health_records

| Column | Type | Constraint |
|--------|------|-----------|
| id | uuid | PK |
| child_id | uuid | FK → children, NOT NULL |
| date | timestamptz | NOT NULL |
| symptoms | text[] | Mảng triệu chứng |
| temperature_c | numeric(3,1) | |
| severity | severity | |
| photo_url | text | |
| notes | text | |
| logged_by | uuid | FK → auth.users |
| created_at | timestamptz | DEFAULT now() |

### 8.4 doctor_visits

| Column | Type | Constraint |
|--------|------|-----------|
| id | uuid | PK |
| child_id | uuid | FK → children, NOT NULL |
| visit_date | date | NOT NULL |
| doctor_name | text | |
| facility | text | Cơ sở y tế |
| reason | text | |
| diagnosis | text | |
| prescription | text | |
| prescription_photo_url | text | |
| test_results | text | |
| test_photo_url | text | |
| follow_up_date | date | Hẹn tái khám → reminder |
| notes | text | |
| created_at | timestamptz | DEFAULT now() |

### 8.5 medicines

| Column | Type | Constraint |
|--------|------|-----------|
| id | uuid | PK |
| child_id | uuid | FK → children, NOT NULL |
| name | text | NOT NULL |
| dosage | text | "2.5ml" |
| frequency | medicine_frequency | NOT NULL |
| reminder_times | time[] | |
| start_date | date | NOT NULL |
| end_date | date | |
| is_active | boolean | DEFAULT true |
| doctor_visit_id | uuid | FK → doctor_visits |
| notes | text | |
| created_at | timestamptz | DEFAULT now() |

### 8.6 medicine_logs

| Column | Type | Constraint |
|--------|------|-----------|
| id | uuid | PK |
| child_id | uuid | FK → children, NOT NULL |
| medicine_id | uuid | FK → medicines, NOT NULL |
| date | date | NOT NULL |
| status | intake_status | NOT NULL |
| time_taken | timestamptz | |
| logged_by | uuid | FK → auth.users |
| created_at | timestamptz | DEFAULT now() |
| **UNIQUE** | | (medicine_id, date) — nếu once_daily |

---

## 9. Tables — Module 6: Daily Checklist

### 9.1 checklist_tasks
Template task — định nghĩa task recurring/custom.

| Column | Type | Constraint |
|--------|------|-----------|
| id | uuid | PK |
| child_id | uuid | FK → children, NOT NULL |
| created_by | uuid | FK → auth.users | |
| title | text | NOT NULL |
| task_type | task_type | NOT NULL — auto/recurring/one_time |
| task_source | task_source | — supplement/medicine/feeding/... |
| source_id | uuid | — FK tới supplement_id/medicine_id/... |
| scheduled_time | time | Giờ trong ngày |
| recurrence | recurrence | Cho recurring tasks |
| recurrence_days | int[] | [1,3,5] = T2,T4,T6 hoặc interval ngày |
| one_time_date | date | Cho one-time tasks |
| reminder_minutes_before | int | 15 = nhắc trước 15 phút |
| notes | text | |
| is_active | boolean | DEFAULT true |
| sort_order | int | |
| created_at | timestamptz | DEFAULT now() |

### 9.2 checklist_completions
Log hoàn thành task mỗi ngày.

| Column | Type | Constraint |
|--------|------|-----------|
| id | uuid | PK |
| task_id | uuid | FK → checklist_tasks, NOT NULL |
| child_id | uuid | FK → children, NOT NULL |
| date | date | NOT NULL |
| completed | boolean | DEFAULT false |
| completed_at | timestamptz | |
| completed_by | uuid | FK → auth.users |
| linked_log_id | uuid | ID của log tương ứng (supplement_log, feeding_log...) |
| linked_log_type | text | 'supplement_log', 'feeding_log', 'activity_log'... |
| notes | text | |
| **UNIQUE** | | (task_id, date) |

### 9.3 streaks (Computed / Materialized)

| Column | Type | Constraint |
|--------|------|-----------|
| id | uuid | PK |
| child_id | uuid | FK → children, NOT NULL, UNIQUE |
| current_streak | int | DEFAULT 0 |
| longest_streak | int | DEFAULT 0 |
| last_completed_date | date | |
| updated_at | timestamptz | DEFAULT now() |

---

## 10. Tables — Community (Q&A)

### 10.1 questions

| Column | Type | Constraint |
|--------|------|-----------|
| id | uuid | PK |
| author_id | uuid | FK → auth.users, NOT NULL |
| title | text | NOT NULL |
| body | text | NOT NULL |
| tags | text[] | ['nutrition', 'sleep'...] |
| child_age_months | int | Tháng tuổi bé khi hỏi |
| answer_count | int | DEFAULT 0 |
| vote_count | int | DEFAULT 0 |
| is_closed | boolean | DEFAULT false |
| created_at | timestamptz | DEFAULT now() |
| updated_at | timestamptz | DEFAULT now() |

### 10.2 answers

| Column | Type | Constraint |
|--------|------|-----------|
| id | uuid | PK |
| question_id | uuid | FK → questions, NOT NULL, ON DELETE CASCADE |
| author_id | uuid | FK → auth.users | NULL nếu AI |
| body | text | NOT NULL |
| is_ai | boolean | DEFAULT false |
| citations | jsonb | Nguồn trích dẫn (cho AI) |
| vote_count | int | DEFAULT 0 |
| created_at | timestamptz | DEFAULT now() |

### 10.3 votes

| Column | Type | Constraint |
|--------|------|-----------|
| id | uuid | PK |
| user_id | uuid | FK → auth.users, NOT NULL |
| answer_id | uuid | FK → answers, NOT NULL, ON DELETE CASCADE |
| value | int | CHECK (value IN (1, -1)) |
| created_at | timestamptz | DEFAULT now() |
| **UNIQUE** | | (user_id, answer_id) |

### 10.4 bookmarks

| Column | Type | Constraint |
|--------|------|-----------|
| id | uuid | PK |
| user_id | uuid | FK → auth.users, NOT NULL |
| question_id | uuid | FK → questions, NOT NULL, ON DELETE CASCADE |
| created_at | timestamptz | DEFAULT now() |
| **UNIQUE** | | (user_id, question_id) |

---

## 11. Tables — AI

### 11.1 ai_chat_sessions

| Column | Type | Constraint |
|--------|------|-----------|
| id | uuid | PK |
| user_id | uuid | FK → auth.users, NOT NULL |
| child_id | uuid | FK → children | Context bé nào |
| title | text | Tự tạo từ câu hỏi đầu tiên |
| created_at | timestamptz | DEFAULT now() |
| updated_at | timestamptz | DEFAULT now() |

### 11.2 ai_chat_messages

| Column | Type | Constraint |
|--------|------|-----------|
| id | uuid | PK |
| session_id | uuid | FK → ai_chat_sessions, NOT NULL, ON DELETE CASCADE |
| role | text | NOT NULL — 'user' / 'assistant' |
| content | text | NOT NULL |
| citations | jsonb | Nguồn (cho assistant) |
| created_at | timestamptz | DEFAULT now() |

### 11.3 ai_insights

| Column | Type | Constraint |
|--------|------|-----------|
| id | uuid | PK |
| child_id | uuid | FK → children, NOT NULL |
| type | text | NOT NULL — 'weekly' / 'monthly' |
| period_start | date | NOT NULL |
| period_end | date | NOT NULL |
| summary | text | NOT NULL |
| data | jsonb | Dữ liệu phân tích chi tiết |
| recommendations | jsonb | [{area, suggestion}] |
| created_at | timestamptz | DEFAULT now() |
| **UNIQUE** | | (child_id, type, period_start) |

---

## 12. Tables — Notifications

### 12.1 notifications

| Column | Type | Constraint |
|--------|------|-----------|
| id | uuid | PK |
| user_id | uuid | FK → auth.users, NOT NULL |
| child_id | uuid | FK → children |
| type | text | NOT NULL — 'vaccination', 'supplement', 'medicine', 'milestone', 'insight', 'checklist', 'streak' |
| title | text | NOT NULL |
| body | text | NOT NULL |
| data | jsonb | Deep link data |
| read | boolean | DEFAULT false |
| push_sent | boolean | DEFAULT false |
| scheduled_at | timestamptz | Lên lịch gửi |
| created_at | timestamptz | DEFAULT now() |

### 12.2 notification_settings

| Column | Type | Constraint |
|--------|------|-----------|
| id | uuid | PK |
| user_id | uuid | FK → auth.users, NOT NULL, UNIQUE |
| vaccination | boolean | DEFAULT true |
| supplement | boolean | DEFAULT true |
| medicine | boolean | DEFAULT true |
| milestone | boolean | DEFAULT true |
| weekly_insight | boolean | DEFAULT true |
| daily_checklist | boolean | DEFAULT true |
| streak_reminder | boolean | DEFAULT true |
| community | boolean | DEFAULT true |

---

## 13. Row Level Security (RLS) Strategy

### Pattern chung

```sql
-- Helper function: lấy family_ids của user hiện tại
CREATE OR REPLACE FUNCTION get_my_family_ids()
RETURNS uuid[] AS $$
  SELECT array_agg(family_id)
  FROM family_members
  WHERE user_id = auth.uid()
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Helper: kiểm tra child thuộc family của user
CREATE OR REPLACE FUNCTION is_my_child(p_child_id uuid)
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM children c
    JOIN family_members fm ON fm.family_id = c.family_id
    WHERE c.id = p_child_id AND fm.user_id = auth.uid()
  )
$$ LANGUAGE sql SECURITY DEFINER STABLE;
```

### RLS Policies

| Bảng | SELECT | INSERT | UPDATE | DELETE |
|------|--------|--------|--------|--------|
| profiles | own only | own only | own only | — |
| families | member only | authenticated | member only | owner only |
| family_members | same family | family owner | family owner | family owner |
| children | my family | my family | my family | my family |
| Tất cả tracking logs | is_my_child() | is_my_child() | is_my_child() | is_my_child() |
| Content (recipes, activities...) | ALL (public read) | — (admin/import) | — | — |
| questions/answers | ALL (public) | authenticated | own only | own only |
| notifications | own only | system | own (read flag) | own only |

---

## 14. Indexes

```sql
-- Performance-critical queries:

-- Tracking logs: luôn query theo child + date
CREATE INDEX idx_growth_records_child_date ON growth_records(child_id, date DESC);
CREATE INDEX idx_sleep_logs_child_started ON sleep_logs(child_id, started_at DESC);
CREATE INDEX idx_feeding_logs_child_started ON feeding_logs(child_id, started_at DESC);
CREATE INDEX idx_diaper_logs_child_time ON diaper_logs(child_id, time DESC);
CREATE INDEX idx_supplement_logs_child_date ON supplement_logs(child_id, date DESC);
CREATE INDEX idx_medicine_logs_child_date ON medicine_logs(child_id, date DESC);
CREATE INDEX idx_activity_logs_child_date ON activity_logs(child_id, date DESC);
CREATE INDEX idx_health_records_child_date ON health_records(child_id, date DESC);

-- Checklist: query hôm nay
CREATE INDEX idx_checklist_completions_child_date ON checklist_completions(child_id, date);
CREATE INDEX idx_checklist_tasks_child_active ON checklist_tasks(child_id) WHERE is_active = true;

-- Content: query theo age range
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
CREATE INDEX idx_articles_search ON articles USING GIN(to_tsvector('simple', title || ' ' || content));
CREATE INDEX idx_questions_search ON questions USING GIN(to_tsvector('simple', title || ' ' || body));
CREATE INDEX idx_recipes_search ON recipes USING GIN(to_tsvector('simple', title || ' ' || description));
```

---

## 15. Tổng hợp bảng

| Nhóm | Bảng | Loại |
|------|------|------|
| **Core** | profiles, families, family_members, children | User data |
| **Growth** | growth_records, milestone_definitions, child_milestones | Tracking + Seed |
| **Vaccination** | vaccines, vaccination_records | Tracking + Seed |
| **Supplement** | supplements, child_supplements, supplement_logs | Tracking + Seed |
| **Nutrition** | recipes, recipe_ingredients, recipe_steps, recipe_allergens, child_allergies, food_introductions, feeding_logs, meal_plans, shopping_lists | Content + Tracking |
| **Activities** | activities, activity_logs | Content + Tracking |
| **Learning** | articles, flashcard_sets, flashcards | Content |
| **Health** | sleep_logs, diaper_logs, health_records, doctor_visits, medicines, medicine_logs | Tracking |
| **Checklist** | checklist_tasks, checklist_completions, streaks | Feature |
| **Community** | questions, answers, votes, bookmarks | UGC |
| **AI** | ai_chat_sessions, ai_chat_messages, ai_insights | AI |
| **Notification** | notifications, notification_settings | System |

**Tổng: 38 bảng** (12 seed/content + 20 tracking/user + 4 community + 2 notification)
