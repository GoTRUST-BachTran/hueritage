# Phase 2: Feature Completion — Auth, Onboarding, Charts, Seed Data

## Overview

| Thuộc tính | Giá trị |
|------------|---------|
| Priority | P1 |
| Effort | 16h |
| Status | **Partially Done** |
| Blocker | Supabase cloud project (cho OTP, Storage policies) |

Hoàn thiện các features core chưa xong: OTP auth flow, onboarding screens, growth charts, vaccination seed data, image picker. Đây là sprint quan trọng nhất — biến app từ "demo" sang "usable".

## Key Insights

- Auth flow 70%: Welcome + PIN done, OTP chưa integrate Supabase Auth
- Onboarding: `family.tsx` và `routine-setup.tsx` còn placeholder
- Growth chart: Data hook done, visualization chưa có
- Vaccines: Schema + service done, seed data BYT Vietnam chưa load
- Image picker: Component referenced nhưng chưa implement

## Requirements

### Functional
- Phone OTP hoàn chỉnh (Supabase Auth phone provider)
- Family creation + join via invite code
- Growth chart visualization (weight/height/head vs WHO)
- Vaccine schedule BYT Vietnam pre-loaded
- Supplement presets (Vitamin D3, K2, sắt, kẽm, v.v.)
- Avatar + photo upload via Supabase Storage

### Non-functional
- OTP timeout 60s, resend limit
- Chart renders < 200ms
- Images resized before upload (max 800px)

## Related Code Files

### Modify
- `app/(auth)/phone.tsx` — Complete OTP flow
- `app/(onboarding)/family.tsx` — Create family + invite
- `app/(onboarding)/routine-setup.tsx` — Daily routine preferences
- `app/(tabs)/tracker/growth.tsx` — Integrate chart library
- `app/(tabs)/tracker/vaccines.tsx` — Display seeded schedule
- `app/(tabs)/more/profile.tsx` — Avatar upload

### Create
- `components/shared/GrowthChart.tsx` — WHO chart component (Victory Native hoặc react-native-svg)
- `components/shared/PhotoPicker.tsx` — Image picker + resize + upload
- `services/storage.ts` — Supabase Storage upload helpers
- `packages/supabase/seed/vaccines-byt.sql` — BYT Vietnam vaccine schedule
- `packages/supabase/seed/supplements-presets.sql` — Default supplements
- `packages/supabase/seed/milestone-definitions.sql` — WHO milestones

## Implementation Steps

### 1. Supabase Project Setup (2h)
- [x] Supabase cloud project running (lefupijyszfptkitkepa.supabase.co)
- [ ] Run all migrations on cloud (`supabase db push`)
- [x] Storage buckets configured in config.toml: `avatars`, `children-photos`, `content`
- [ ] Verify Storage policies applied on cloud

### 2. Auth — Admin-created users + PIN login ✅ (ĐÃ BỎ OTP)
- [x] `phone.tsx`: Login bằng `signInWithPassword(phone, pin)` — KHÔNG dùng OTP
- [x] `change-pin.tsx`: Force PIN change on first login (`must_change_pin` flag)
- [x] `admin_create_user()` RPC: Admin tạo user (service_role only)
- [x] `seed.sql`: Seed test user `+84969427306` / `123456`
- [x] Profile setup flow: display_name + role_label
- [x] Post-login routing: must_change_pin → change-pin → profile-setup → family → home

### 3. Onboarding — Family Setup ✅
- [x] `family.tsx`: Tạo gia đình (RPC `create_family_with_member` — atomic)
- [x] `add-child.tsx`: Thêm bé (name, nickname, gender, DOB, avatar upload)
- [ ] Join via invite code (UI done, cần test với cloud)
- [ ] `routine-setup.tsx`: Future enhancement

### 4. Seed Data (2h) ✅
- [x] `vaccines-byt.sql`: 27 vaccines BYT Vietnam (với scheduled_month, dose_number, is_mandatory)
  - BCG, Viêm gan B (0 tháng)
  - 5 trong 1 / 6 trong 1 (2,3,4 tháng)
  - Rota, Phế cầu, Cúm (2,4 tháng)
  - Sởi, MMR (9,12,18 tháng)
  - Viêm não Nhật Bản (12-15 tháng)
- [x] `supplements.sql`: 8 presets (Vitamin D3, K1, Sắt, Kẽm, DHA, Vitamin A, Probiotic, Canxi) — BYT + AAP guidelines
- [x] `milestones.sql`: 35 milestones (motor, cognitive, social, language) — CDC + WHO
- [ ] Run seed scripts after migrations (cần Supabase cloud)

### 5. Growth Chart (3h) ✅
- [x] Installed `react-native-gifted-charts`
- [x] `GrowthChart.tsx`: Line chart with WHO P3/P50/P97 reference lines
  - X axis: age (months)
  - Y axis: weight (kg) / height (cm) / head circ (cm)
  - 3 preset views: Weight (kg), Height (cm), Head circumference (cm)
  - Child's actual measurements plotted as solid line
  - WHO P3/P50/P97 dashed reference lines (boys + girls data)
- [x] Integrated into `growth.tsx` screen with metric toggle buttons
- [ ] Touch dot → show detail (date, exact measurement, percentile) — future enhancement

### 6. Photo Picker + Upload (2h) ✅
- [x] `PhotoPicker.tsx`: Camera + Library picker with Alert menu, remove button
- [x] Dùng `expo-image-picker` + `expo-image` for display
- [ ] Resize to max 800px before upload (TODO khi integrate Storage)
- [x] `services/storage.ts`: uploadChildAvatar, uploadProfileAvatar, uploadPhoto (typed buckets)
- [ ] Integrate vào profile.tsx (avatar) và feeding.tsx (meal photo) — cần Supabase Storage bucket setup

### 7. Vaccine Screen Enhancement (2h)
- [ ] Display seeded vaccine schedule as timeline
- [ ] Group by month (0, 2, 4, 6, 9, 12, 18, 24, 36)
- [ ] Color code: done (green), upcoming (yellow), overdue (red), skipped (gray)
- [ ] Tap vaccine → bottom sheet with details + mark done/skipped
- [ ] Reminder badge for overdue vaccines

## Success Criteria

- [ ] Đăng ký mới bằng SĐT → OTP → PIN → Profile → Family → Add child → Home
- [ ] Returning user: PIN login → Home (< 3s)
- [ ] Growth chart hiển thị đúng WHO bands + measurements
- [ ] 30+ vaccines BYT Vietnam pre-loaded
- [ ] Avatar upload + display hoạt động
- [ ] Invite code: tạo → share → join hoạt động

## Risk Assessment

| Risk | Impact | Mitigation |
|------|--------|------------|
| SMS provider cost | Medium | Dùng OTP `000000` cho dev, real SMS chỉ production |
| Chart library bundle size | Low | Victory Native tree-shakeable |
| Image upload fail offline | Medium | Queue upload, show placeholder until sync |
| Vaccine data accuracy | High | Cross-check với website tiemchungmorong.vn |

## Next Steps

→ Phase 3: AI Chat + Community
