# CLAUDE.md — HaBaNa BabyCare

## Language

Luôn trả lời bằng **tiếng Việt**.

## Project Overview

**HaBaNa** là ứng dụng mobile chăm sóc bé 0-36 tháng tuổi, giúp phụ huynh Việt Nam (Bố, Mẹ, Ông, Bà) theo dõi phát triển, dinh dưỡng, hoạt động, học tập, sức khoẻ và nhận hỗ trợ AI.

- **Đây là dự án cá nhân**, KHÔNG thuộc gotrust-os monorepo
- Repo: `~/Private/apps/habana/`
- Docs: `docs/business/BRD.md`, `docs/business/user-flows.md`, `docs/architecture/data-model.md`

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Mobile | React Native + Expo SDK 55 |
| Styling | NativeWind v4 (TailwindCSS) |
| Navigation | Expo Router (file-based) |
| State | Zustand |
| Backend | Supabase (Auth, PostgreSQL, Storage, Edge Functions, Realtime) |
| AI Engine | GLM-4.7 |
| E-commerce | Shopee Open Platform API (deep link) |
| Offline DB | WatermelonDB (planned) |

## Commands

```bash
cd apps/mobile

# Dev
npx expo start                    # Start dev server
npx expo start --clear            # Clear cache + start

# Build
npx expo export                   # Export for production
eas build --platform ios          # iOS build
eas build --platform android      # Android build

# Supabase
npx supabase start                # Local Supabase
npx supabase db reset             # Reset local DB
npx supabase migration up         # Run migrations
```

## Architecture

### Folder Structure (Expo Router)

```
app/
├── _layout.tsx              # Root: auth listener, Stack
├── index.tsx                # Splash redirect
├── (auth)/                  # Auth flow: welcome → phone → otp → pin → profile
├── (onboarding)/            # First-time: family → add-child → routine-setup
├── (tabs)/                  # Main app: home, tracker, nutrition, discover, more
│   ├── home/
│   ├── tracker/
│   ├── nutrition/
│   ├── discover/
│   └── more/
└── (modals)/                # Quick actions: feed, sleep, diaper
```

### Key Patterns

- **Auth flow**: Phone OTP (Supabase) → PIN 6 số (SecureStore) → Profile setup
- **Multi-child**: Zustand store `activeChildId`, switch từ header
- **RLS**: Mọi table dùng Row Level Security, helper functions: `is_my_child()`, `is_my_family()`
- **Daily Checklist**: Check task → auto-create tracking log (feeding_log, sleep_log, etc.)
- **Content Pipeline**: AI generate → review → approve → import to DB

### Path Alias

`@/*` → `src/*` (tsconfig paths) + `lib/`, `stores/`, `components/`

## Conventions

- Ngôn ngữ UI: Tiếng Việt only
- Đơn vị: kg, cm, °C (metric)
- Date format: dd/MM/yyyy
- Phone format: +84
- Tiêu chuẩn tăng trưởng: WHO Growth Standards
- Lịch tiêm chủng: BYT Việt Nam
- Currency: không dùng `float`, dùng integer (VNĐ)

## Domain Data

| Module | Key Tables |
|--------|-----------|
| Growth | growth_records, milestone_definitions, child_milestones |
| Nutrition | recipes, feeding_logs, meal_plans, food_introductions, child_allergies |
| Activities | activities, activity_logs, flashcard_sets, flashcards |
| Health | vaccination_records, supplements, sleep_logs, diaper_logs, health_records |
| Community | questions, answers, votes |
| AI | ai_chat_sessions, ai_chat_messages, ai_insights |
| System | profiles, families, family_members, children, notifications |

## Important Notes

- Supabase project chưa tạo — cần `.env` với `EXPO_PUBLIC_SUPABASE_URL` và `EXPO_PUBLIC_SUPABASE_ANON_KEY`
- Migration SQL tại `packages/supabase/migrations/00001_initial_schema.sql`
- Seed data (vaccines BYT, supplements, milestones WHO) chưa tạo
