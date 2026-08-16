# SRS — Software Requirements Specification

# HaBaNa BabyCare

> Cập nhật: 2026-03-16
> Phiên bản: 1.0
> Trạng thái: Draft
> Tham chiếu: BRD v1.1, Data Model v1.0, Design System v1.0, User Flows v1.0

---

## 1. Giới thiệu

### 1.1 Mục đích

Tài liệu SRS mô tả chi tiết **yêu cầu chức năng** (Functional Requirements) và **yêu cầu phi chức năng** (Non-Functional Requirements) cho ứng dụng HaBaNa BabyCare — ứng dụng mobile chăm sóc bé 0-36 tháng.

### 1.2 Phạm vi

- **In scope**: MVP gồm 6 modules chính + AI + Community Q&A + Offline
- **Out of scope**: Camera monitor, video call, marketplace, multi-language, web admin panel

### 1.3 Tài liệu liên quan

| Tài liệu | Path | Mô tả |
|-----------|------|--------|
| BRD | `docs/business/BRD.md` | Yêu cầu nghiệp vụ |
| User Flows | `docs/business/user-flows.md` | Luồng sử dụng 50+ màn hình |
| Data Model | `docs/architecture/data-model.md` | 38 bảng, 35 enums, RLS |
| Design System | `docs/architecture/design-system.md` | Colors, typography, animation |
| Component Library | `docs/architecture/component-library.md` | 70+ components, Atomic Design |

### 1.4 Ký hiệu

| Ký hiệu | Ý nghĩa |
|----------|---------|
| **[FR-XX]** | Functional Requirement |
| **[NFR-XX]** | Non-Functional Requirement |
| **[P0]** | Must-have (MVP) |
| **[P1]** | Should-have (MVP nếu kịp) |
| **[P2]** | Nice-to-have (Post-MVP) |

---

## 2. Yêu cầu chức năng — Authentication & Onboarding

### FR-AUTH: Xác thực

| ID | Requirement | Priority | Ghi chú |
|----|-------------|----------|---------|
| FR-AUTH-01 | Đăng ký bằng số điện thoại Việt Nam (+84) | P0 | Supabase Auth OTP |
| FR-AUTH-02 | Xác minh OTP 6 số qua SMS | P0 | Timeout 60s, max 3 attempts |
| FR-AUTH-03 | Tạo PIN 6 số sau khi xác minh OTP | P0 | Lưu hash vào SecureStore |
| FR-AUTH-04 | Đăng nhập bằng PIN 6 số | P0 | Không cần OTP lại nếu token còn valid |
| FR-AUTH-05 | Sai PIN 3 lần → yêu cầu xác minh OTP lại | P0 | Chống brute force |
| FR-AUTH-06 | Quên PIN → xác minh OTP → tạo PIN mới | P0 | |
| FR-AUTH-07 | Face ID / Touch ID thay thế PIN | P1 | expo-local-authentication |
| FR-AUTH-08 | Auto-refresh JWT token | P0 | Supabase SDK handles |
| FR-AUTH-09 | Đăng xuất xóa local data | P0 | Clear stores + SecureStore |

### FR-ONBOARD: Onboarding

| ID | Requirement | Priority | Ghi chú |
|----|-------------|----------|---------|
| FR-ONBOARD-01 | Welcome slides (3 slides + CTA) | P0 | Ảnh bé gia đình |
| FR-ONBOARD-02 | Nhập thông tin cá nhân (tên, vai trò) | P0 | 4 roles: Mẹ/Bố/Ông/Bà |
| FR-ONBOARD-03 | Tạo gia đình mới | P0 | Tên gia đình, auto-gen invite code |
| FR-ONBOARD-04 | Tham gia gia đình bằng mã mời 8 ký tự | P0 | Validate + auto join |
| FR-ONBOARD-05 | Tham gia gia đình bằng QR code | P1 | expo-barcode-scanner |
| FR-ONBOARD-06 | Thêm bé — Bước 1: Thông tin cơ bản (tên, DOB, giới tính) | P0 | Required fields |
| FR-ONBOARD-07 | Thêm bé — Bước 2: Thể trạng (cân nặng, chiều cao, sinh thường/mổ, tuổi thai) | P0 | Skippable |
| FR-ONBOARD-08 | Thêm bé — Bước 3: Dị ứng (8 nhóm + custom) | P0 | Skippable |
| FR-ONBOARD-09 | Chọn phương pháp ăn dặm (nếu bé ≥5 tháng) | P1 | Truyền thống/BLW/Nhật |
| FR-ONBOARD-10 | Gợi ý routine mẫu theo tháng tuổi | P1 | Auto-create checklist tasks |
| FR-ONBOARD-11 | Upload ảnh bé (avatar) | P0 | Supabase Storage bucket |

### FR-FAMILY: Quản lý gia đình

| ID | Requirement | Priority | Ghi chú |
|----|-------------|----------|---------|
| FR-FAMILY-01 | Xem danh sách thành viên gia đình | P0 | Avatar, tên, vai trò |
| FR-FAMILY-02 | Mời thành viên mới (copy mã / chia sẻ) | P0 | Share via Zalo/SMS |
| FR-FAMILY-03 | Xóa thành viên khỏi gia đình | P0 | Chỉ owner |
| FR-FAMILY-04 | Thêm bé mới (sau onboarding) | P0 | Từ Settings |
| FR-FAMILY-05 | Sửa thông tin bé | P0 | Tất cả fields |
| FR-FAMILY-06 | Switch giữa các bé (multi-child) | P0 | ChildSwitcher component |

---

## 3. Yêu cầu chức năng — Home Dashboard & Checklist

### FR-HOME: Home Dashboard

| ID | Requirement | Priority | Ghi chú |
|----|-------------|----------|---------|
| FR-HOME-01 | Hiển thị greeting theo thời gian trong ngày + tên user | P0 | "Chào buổi sáng, Mẹ Hà!" |
| FR-HOME-02 | Hiển thị avatar + tên + tuổi bé active | P0 | "Bé Hà — 7 tháng 12 ngày" |
| FR-HOME-03 | Child switcher cho multi-child | P0 | Tab/avatar horizontal |
| FR-HOME-04 | Daily Checklist chia theo 4 khung giờ | P0 | Sáng/Trưa/Chiều/Tối |
| FR-HOME-05 | Progress bar + completion count | P0 | "12/15 hoàn thành" |
| FR-HOME-06 | Streak counter | P1 | "🔥 14 ngày liên tiếp" |
| FR-HOME-07 | Summary cards (ngủ, ăn, tã, vitamin) | P0 | Horizontal scroll |
| FR-HOME-08 | Tap summary card → navigate đến module | P0 | Deep link |

### FR-CHECK: Daily Checklist

| ID | Requirement | Priority | Ghi chú |
|----|-------------|----------|---------|
| FR-CHECK-01 | Auto-generate tasks từ supplements đang dùng | P0 | Mỗi supplement active → task |
| FR-CHECK-02 | Auto-generate tasks từ medicines đang dùng | P0 | Theo tần suất uống |
| FR-CHECK-03 | Auto-generate tasks từ feeding schedule | P1 | Dựa trên routine setup |
| FR-CHECK-04 | Auto-generate AI activity suggestions | P2 | 3-5 gợi ý/ngày |
| FR-CHECK-05 | User tạo task định kỳ (recurring) | P0 | Tên, giờ, lặp lại pattern |
| FR-CHECK-06 | User tạo task 1 lần (one-time) | P0 | Tên, ngày, giờ |
| FR-CHECK-07 | Check task supplement → auto-create supplement_log | P0 | Instant, no form |
| FR-CHECK-08 | Check task medicine → auto-create medicine_log | P0 | Instant |
| FR-CHECK-09 | Check task feeding → open QuickLogSheet | P0 | Bottom sheet with food/amount/reaction |
| FR-CHECK-10 | Check task sleep → start Sleep Timer | P0 | Timer widget |
| FR-CHECK-11 | Check task activity → auto-create activity_log | P0 | Optional note input |
| FR-CHECK-12 | Check task custom → mark done only | P0 | Không tạo log |
| FR-CHECK-13 | Uncheck task → confirm + remove linked log | P0 | Alert confirm |
| FR-CHECK-14 | Long-press task → Edit / Tạm tắt / Xóa | P0 | Action sheet |
| FR-CHECK-15 | Streak tính toán: ≥80% tasks/ngày = count | P1 | streaks table |
| FR-CHECK-16 | Reminder notification cho mỗi task | P1 | X phút trước scheduled_time |

---

## 4. Yêu cầu chức năng — Growth Tracker

### FR-GROWTH: Tăng trưởng

| ID | Requirement | Priority | Ghi chú |
|----|-------------|----------|---------|
| FR-GROWTH-01 | Nhập chỉ số: cân nặng (g), chiều cao (cm), chu vi đầu (cm) | P0 | 1 record/ngày max |
| FR-GROWTH-02 | WHO Growth Chart với đường percentile (3, 15, 50, 85, 97) | P0 | SVG chart, pinch zoom |
| FR-GROWTH-03 | Chart riêng cho nam/nữ | P0 | WHO data tables |
| FR-GROWTH-04 | 4 loại chart: weight-for-age, height-for-age, head-for-age, weight-for-height | P0 | Tab switch |
| FR-GROWTH-05 | Tap data point → tooltip chi tiết | P0 | Date, value, percentile |
| FR-GROWTH-06 | Tô màu vùng: xanh (P15-85), vàng (P3-15, P85-97), đỏ (<P3, >P97) | P0 | Visual warning |
| FR-GROWTH-07 | Auto-calculate BMI | P0 | Từ weight + height |
| FR-GROWTH-08 | Cảnh báo khi bé dưới P3 hoặc trên P97 | P0 | Alert + gợi ý khám |
| FR-GROWTH-09 | Cảnh báo cross 2 đường percentile trong 1 tháng | P1 | Rapid change detection |
| FR-GROWTH-10 | Xem lịch sử đo (list, sortable) | P0 | Edit/delete from list |
| FR-GROWTH-11 | Hiển thị tuổi hiệu chỉnh cho bé sinh thiếu tháng | P0 | Dùng corrected age cho chart |

### FR-MILE: Milestones

| ID | Requirement | Priority | Ghi chú |
|----|-------------|----------|---------|
| FR-MILE-01 | Hiển thị milestones theo tháng tuổi hiện tại | P0 | 60 milestones seed |
| FR-MILE-02 | Filter theo lĩnh vực (6 dev_areas) | P0 | Chip filter |
| FR-MILE-03 | Đánh dấu "Đã đạt" + chọn ngày + ghi chú | P0 | Celebration animation |
| FR-MILE-04 | Progress: X/Y mốc đã đạt cho tháng hiện tại | P0 | ProgressRing |
| FR-MILE-05 | Section "Nên đạt", "Sắp tới", "Đã đạt" | P0 | Grouped list |
| FR-MILE-06 | Red flag khi quá muộn (> expected_month_max) | P0 | Coral highlight |
| FR-MILE-07 | Link đến activities phù hợp khi chưa đạt milestone | P1 | "Gợi ý hoạt động" |
| FR-MILE-08 | Tuổi hiệu chỉnh cho milestones (bé thiếu tháng) | P0 | |

### FR-VAX: Tiêm chủng

| ID | Requirement | Priority | Ghi chú |
|----|-------------|----------|---------|
| FR-VAX-01 | Hiển thị lịch tiêm dựa trên DOB + vaccine schedule | P0 | Auto-calculate dates |
| FR-VAX-02 | Phân loại: Sắp tới / Đã tiêm / Trễ hẹn / Tất cả | P0 | Tab filter |
| FR-VAX-03 | Đánh dấu "Đã tiêm" + ngày, nơi tiêm, số lô, phản ứng | P0 | Full form |
| FR-VAX-04 | Đánh dấu "Bỏ qua" + lý do | P0 | |
| FR-VAX-05 | Phân biệt miễn phí (BYT) vs dịch vụ | P0 | Badge tag |
| FR-VAX-06 | Reminder trước 3 ngày + ngày tiêm | P1 | Push notification |
| FR-VAX-07 | Highlight vaccine trễ hẹn (coral) | P0 | Overdue detection |

### FR-SUPP: Supplement Tracker

| ID | Requirement | Priority | Ghi chú |
|----|-------------|----------|---------|
| FR-SUPP-01 | Danh sách preset supplements (10 loại seed) | P0 | User bật/tắt |
| FR-SUPP-02 | Tự thêm supplement mới | P0 | Custom name, dose |
| FR-SUPP-03 | Cài đặt liều lượng, giờ nhắc cho mỗi supplement | P0 | Override default |
| FR-SUPP-04 | Log uống: Đã uống / Bỏ lỡ / Hoãn | P0 | From checklist or supplement tab |
| FR-SUPP-05 | Tuân thủ % (tuần/tháng) | P0 | ComplianceCalendar view |
| FR-SUPP-06 | Calendar view: ngày nào đã/chưa uống | P0 | Tap ngày → sửa |
| FR-SUPP-07 | Tạm ngưng supplement (is_active = false) | P0 | |
| FR-SUPP-08 | Reminder hàng ngày theo giờ cài đặt | P1 | Push notification |
| FR-SUPP-09 | Liều theo cân nặng (auto-calculate khi có growth data mới) | P2 | Cho Sắt: 1mg/kg |

---

## 5. Yêu cầu chức năng — Nutrition

### FR-RECIPE: Công thức nấu ăn

| ID | Requirement | Priority | Ghi chú |
|----|-------------|----------|---------|
| FR-RECIPE-01 | Hiển thị recipes lọc theo tháng tuổi bé | P0 | age_month_min/max |
| FR-RECIPE-02 | Filter: phương pháp, bữa, độ khó, thời gian nấu | P0 | FilterChips |
| FR-RECIPE-03 | Auto-filter: ẩn recipes có allergen của bé | P0 | child_allergies ↔ recipe_allergens |
| FR-RECIPE-04 | Cảnh báo allergen nếu recipe chứa allergen đã biết | P0 | Coral badge |
| FR-RECIPE-05 | Chi tiết recipe: nguyên liệu, cách làm, dinh dưỡng | P0 | Tab view |
| FR-RECIPE-06 | Thêm nguyên liệu vào shopping list | P0 | Bulk add |
| FR-RECIPE-07 | Yêu thích (bookmark) recipe | P0 | Heart toggle |
| FR-RECIPE-08 | Full-text search recipes (Vietnamese) | P0 | GIN index |
| FR-RECIPE-09 | Section "Gợi ý cho bé", "Phổ biến", "Mới nhất" | P0 | |

### FR-FEED: Feeding Log

| ID | Requirement | Priority | Ghi chú |
|----|-------------|----------|---------|
| FR-FEED-01 | Ghi log bú mẹ: bên, thời lượng, timer | P0 | Timer hoặc manual |
| FR-FEED-02 | Ghi log bú bình: ml, loại sữa, thương hiệu, nhiệt độ | P0 | Recent brands auto-suggest |
| FR-FEED-03 | Ghi log ăn dặm: bữa, món, lượng, phản ứng, dị ứng, ảnh | P0 | Full form |
| FR-FEED-04 | Ghi log nước uống: ml, loại | P0 | Quick input |
| FR-FEED-05 | Timeline view theo ngày | P0 | Vertical timeline |
| FR-FEED-06 | Tóm tắt ngày: số bữa, tổng ml, tổng gram | P0 | |
| FR-FEED-07 | Xem theo tuần/tháng (biểu đồ) | P1 | Bar chart |
| FR-FEED-08 | Quick log từ checklist (simplified form) | P0 | Bottom sheet |

### FR-MEAL: Meal Plan (AI)

| ID | Requirement | Priority | Ghi chú |
|----|-------------|----------|---------|
| FR-MEAL-01 | AI tạo thực đơn 7 ngày dựa trên profile bé | P1 | GLM-4.7 via Edge Function |
| FR-MEAL-02 | Input: tháng tuổi, thể trạng, dị ứng, phương pháp | P1 | Auto-fill from child profile |
| FR-MEAL-03 | Swap từng món trong meal plan | P1 | AI gợi ý alternatives |
| FR-MEAL-04 | Regenerate toàn bộ meal plan | P1 | |
| FR-MEAL-05 | Auto-generate shopping list từ meal plan | P1 | Grouped by category |
| FR-MEAL-06 | Tổng dinh dưỡng mỗi ngày (bar chart) | P2 | |

### FR-FOOD: Giới thiệu thực phẩm (3-Day Rule)

| ID | Requirement | Priority | Ghi chú |
|----|-------------|----------|---------|
| FR-FOOD-01 | Danh sách thực phẩm đã thử: safe / testing / allergic / pending | P0 | Status badges |
| FR-FOOD-02 | Bắt đầu thử thực phẩm mới → auto reminder 3 ngày | P0 | |
| FR-FOOD-03 | Ghi phản ứng dị ứng: loại, mức độ | P0 | → auto add child_allergies |
| FR-FOOD-04 | Xong 3 ngày không phản ứng → đánh dấu "An toàn" | P0 | Celebration |
| FR-FOOD-05 | AI gợi ý thực phẩm nên thử tiếp theo tháng tuổi | P2 | |

### FR-SHOP: Mua sắm & Shopee

| ID | Requirement | Priority | Ghi chú |
|----|-------------|----------|---------|
| FR-SHOP-01 | Shopping list: items grouped by category | P0 | Check/uncheck |
| FR-SHOP-02 | Thêm/xóa items trong list | P0 | |
| FR-SHOP-03 | "Mua trên Shopee" → deep link sang Shopee app | P1 | Affiliate link |
| FR-SHOP-04 | Shopee search keywords auto-generate từ item name | P1 | |

---

## 6. Yêu cầu chức năng — Activities & Learning

### FR-ACT: Hoạt động

| ID | Requirement | Priority | Ghi chú |
|----|-------------|----------|---------|
| FR-ACT-01 | Thư viện hoạt động lọc theo tháng tuổi | P0 | age range filter |
| FR-ACT-02 | Filter: lĩnh vực, độ khó, dụng cụ | P0 | |
| FR-ACT-03 | Chi tiết: hướng dẫn step-by-step, lợi ích, mẹo | P0 | |
| FR-ACT-04 | "Đã chơi hôm nay" → log với duration, rating, notes | P0 | |
| FR-ACT-05 | AI gợi ý 3-5 hoạt động/ngày theo milestone progress | P2 | |
| FR-ACT-06 | Gợi ý đồ chơi theo tháng: DIY + mua (Shopee link) | P1 | |

### FR-LEARN: Học tập

| ID | Requirement | Priority | Ghi chú |
|----|-------------|----------|---------|
| FR-LEARN-01 | Bài viết phương pháp giáo dục (Montessori, Doman, Reggio, Shichida) | P1 | Content pipeline |
| FR-LEARN-02 | Digital flashcard viewer: trình chiếu auto/manual | P1 | Full screen |
| FR-LEARN-03 | Flashcard sets có sẵn + user tự tạo | P1 | Upload ảnh + text |
| FR-LEARN-04 | Tốc độ trình chiếu tùy chỉnh (Glenn Doman style) | P2 | |
| FR-LEARN-05 | Gợi ý sách theo tháng tuổi + Shopee link | P2 | |
| FR-LEARN-06 | Articles: full-text search, filter by category + age | P1 | |

---

## 7. Yêu cầu chức năng — Health Care

### FR-SLEEP: Giấc ngủ

| ID | Requirement | Priority | Ghi chú |
|----|-------------|----------|---------|
| FR-SLEEP-01 | Timer mode: bấm bắt đầu → bấm kết thúc | P0 | Background timer |
| FR-SLEEP-02 | Manual mode: nhập giờ bắt đầu/kết thúc | P0 | |
| FR-SLEEP-03 | Metadata: loại (đêm/ngày), chất lượng, nơi ngủ | P0 | |
| FR-SLEEP-04 | Timeline 24h (horizontal bar) | P0 | SleepTimeline component |
| FR-SLEEP-05 | Tổng giấc ngủ ngày/đêm so với chuẩn theo tuổi | P0 | |
| FR-SLEEP-06 | Biểu đồ tuần: cột so sánh tổng giấc ngủ mỗi ngày | P1 | |
| FR-SLEEP-07 | AI insight giấc ngủ | P2 | |

### FR-DIAPER: Tã

| ID | Requirement | Priority | Ghi chú |
|----|-------------|----------|---------|
| FR-DIAPER-01 | Ghi nhận nhanh: loại (ướt/bẩn/cả hai) | P0 | 1-tap |
| FR-DIAPER-02 | Chi tiết phân: màu, kết cấu, ảnh | P0 | Color chart chips |
| FR-DIAPER-03 | Cảnh báo phân trắng/đỏ | P0 | Coral alert "Nên khám ngay" |
| FR-DIAPER-04 | Cảnh báo < 6 tã ướt/ngày (sơ sinh) | P0 | Mất nước warning |
| FR-DIAPER-05 | Tóm tắt ngày + biểu đồ tuần | P1 | |

### FR-HEALTH: Sức khỏe

| ID | Requirement | Priority | Ghi chú |
|----|-------------|----------|---------|
| FR-HEALTH-01 | Ghi triệu chứng: multi-select, nhiệt độ, mức độ, ảnh | P0 | |
| FR-HEALTH-02 | AI symptom reference (THAM KHẢO, có disclaimer) | P1 | GLM-4.7 |
| FR-HEALTH-03 | Emergency info offline: sơ cứu, số cấp cứu, khi nào khám | P0 | Static, cached |
| FR-HEALTH-04 | Gọi cấp cứu 115 trực tiếp | P0 | Linking.openURL tel: |
| FR-HEALTH-05 | Doctor visit log: chẩn đoán, đơn thuốc, xét nghiệm, tái khám | P0 | Ảnh đơn thuốc |
| FR-HEALTH-06 | Medicine tracker: tên, liều, tần suất, giờ, start/end | P0 | |
| FR-HEALTH-07 | Medicine log: đã uống / bỏ lỡ | P0 | From checklist integration |
| FR-HEALTH-08 | Tái khám reminder | P1 | Push notification |

---

## 8. Yêu cầu chức năng — AI Engine

### FR-AI: AI Chat & Insights

| ID | Requirement | Priority | Ghi chú |
|----|-------------|----------|---------|
| FR-AI-01 | AI Chat: hỏi đáp context-aware (profile bé gửi kèm) | P0 | GLM-4.7 via Edge Function |
| FR-AI-02 | Chat streaming (token by token) | P1 | Server-sent events |
| FR-AI-03 | Mỗi response phải có citations (nguồn tham khảo) | P0 | Guardrail |
| FR-AI-04 | Disclaimer y khoa tự động | P0 | "Không thay thế bác sĩ" |
| FR-AI-05 | Guardrails: không chẩn đoán, không kê đơn | P0 | System prompt |
| FR-AI-06 | Link nội bộ trong AI response (recipe, activity) | P1 | Deep link |
| FR-AI-07 | Weekly Insight: tổng hợp tuần (ngủ, ăn, tã) | P2 | pg_cron trigger |
| FR-AI-08 | Monthly Insight: growth chart, milestone progress | P2 | |
| FR-AI-09 | Không giới hạn số lượng chat (MVP) | P0 | Monitor cost |

---

## 9. Yêu cầu chức năng — Community & Notifications

### FR-QA: Hỏi đáp

| ID | Requirement | Priority | Ghi chú |
|----|-------------|----------|---------|
| FR-QA-01 | Đặt câu hỏi: tiêu đề, nội dung, tags, tháng tuổi bé | P1 | |
| FR-QA-02 | AI auto-draft câu trả lời (hiện ngay khi đăng) | P1 | GLM-4.7 |
| FR-QA-03 | User trả lời | P1 | |
| FR-QA-04 | Upvote / Downvote câu trả lời | P1 | |
| FR-QA-05 | Bookmark câu hỏi | P1 | |
| FR-QA-06 | Full-text search trong Q&A | P1 | |
| FR-QA-07 | Filter theo tag + tháng tuổi | P1 | |

### FR-NOTIF: Thông báo

| ID | Requirement | Priority | Ghi chú |
|----|-------------|----------|---------|
| FR-NOTIF-01 | Push notification via Expo Notifications → APNs | P1 | |
| FR-NOTIF-02 | In-app notification center (bell icon + badge) | P0 | |
| FR-NOTIF-03 | Notification types: tiêm chủng, supplement, thuốc, milestone, insight, checklist, streak | P1 | |
| FR-NOTIF-04 | Tap notification → deep link đến màn hình liên quan | P1 | |
| FR-NOTIF-05 | Bật/tắt từng loại notification | P0 | Settings |
| FR-NOTIF-06 | Quiet hours (mặc định 22:00 - 06:00) | P1 | |
| FR-NOTIF-07 | Mark as read | P0 | |

---

## 10. Yêu cầu chức năng — Settings & Profile

### FR-SETTINGS

| ID | Requirement | Priority | Ghi chú |
|----|-------------|----------|---------|
| FR-SET-01 | Sửa profile cá nhân (tên, avatar, vai trò) | P0 | |
| FR-SET-02 | Đổi PIN | P0 | Confirm PIN cũ trước |
| FR-SET-03 | Quản lý gia đình (xem thành viên, mời, xóa) | P0 | |
| FR-SET-04 | Quản lý bé (sửa profile, thêm bé, xóa bé) | P0 | Xóa confirm |
| FR-SET-05 | Cài đặt notification (per-type toggle) | P0 | |
| FR-SET-06 | Đổi phương pháp ăn dặm | P0 | Ảnh hưởng recipe filter |
| FR-SET-07 | Export dữ liệu (JSON/CSV) | P2 | |
| FR-SET-08 | Xóa tất cả dữ liệu (danger zone) | P1 | Double confirm |
| FR-SET-09 | Đăng xuất | P0 | |

---

## 11. Yêu cầu phi chức năng

### NFR-PERF: Hiệu năng

| ID | Requirement | Target | Đo lường |
|----|-------------|--------|---------|
| NFR-PERF-01 | App startup time (cold) | < 2s | Time to interactive |
| NFR-PERF-02 | Screen transition | < 300ms | Navigation animation |
| NFR-PERF-03 | API response time (Supabase) | < 500ms P95 | Supabase dashboard |
| NFR-PERF-04 | AI Chat first token | < 2s | Edge Function latency |
| NFR-PERF-05 | List scroll | 60 FPS | No jank |
| NFR-PERF-06 | Image loading | < 1s (cached), < 3s (first load) | expo-image metrics |
| NFR-PERF-07 | Growth Chart render | < 500ms | SVG render time |
| NFR-PERF-08 | Memory usage | < 150MB active | iOS Memory Gauge |
| NFR-PERF-09 | Bundle size | < 25MB (IPA) | EAS Build output |

### NFR-SECURITY: Bảo mật

| ID | Requirement | Ghi chú |
|----|-------------|---------|
| NFR-SEC-01 | RLS trên tất cả 38 bảng | Không có bảng public write |
| NFR-SEC-02 | PIN hash (không lưu plaintext) | bcrypt hoặc expo-crypto |
| NFR-SEC-03 | JWT tokens auto-refresh | Supabase SDK |
| NFR-SEC-04 | Supabase Storage: children-photos bucket private | RLS on storage |
| NFR-SEC-05 | .env không commit vào git | .gitignore |
| NFR-SEC-06 | API keys qua Edge Function (không expose client-side) | GLM key server-only |
| NFR-SEC-07 | AI guardrails: không kê thuốc, không chẩn đoán | System prompt |
| NFR-SEC-08 | Input sanitization (XSS prevention) | Supabase parameterized queries |

### NFR-RELIABILITY: Độ tin cậy

| ID | Requirement | Target |
|----|-------------|--------|
| NFR-REL-01 | Crash rate | < 1% |
| NFR-REL-02 | Offline data sync success | > 99% |
| NFR-REL-03 | Push notification delivery | > 95% |
| NFR-REL-04 | Data backup | Supabase auto daily backup |
| NFR-REL-05 | Emergency info always available | Cached offline, no network needed |

### NFR-UX: Trải nghiệm người dùng

| ID | Requirement | Ghi chú |
|----|-------------|---------|
| NFR-UX-01 | Thao tác 1 tay (ngón cái) cho quick actions | FAB, bottom tabs, bottom sheets |
| NFR-UX-02 | Check task supplement: ≤ 1 tap | Instant log |
| NFR-UX-03 | Ghi log feeding: ≤ 5 taps | QuickLogSheet |
| NFR-UX-04 | Font size readable cho người lớn tuổi (Ông/Bà) | Base 15px, hỗ trợ Dynamic Type |
| NFR-UX-05 | Touch target ≥ 44×44 pt | WCAG compliance |
| NFR-UX-06 | Haptic feedback cho mọi interactive element | expo-haptics |
| NFR-UX-07 | Skeleton loading (no blank screens) | Shimmer animation |
| NFR-UX-08 | Empty state illustrations cho mọi danh sách trống | Custom illustrations |
| NFR-UX-09 | Error messages tiếng Việt, thân thiện | Không hiện lỗi kỹ thuật |
| NFR-UX-10 | Animation mượt mà, respect Reduce Motion | Reanimated v3 |

### NFR-OFFLINE: Offline

| ID | Requirement | Ghi chú |
|----|-------------|---------|
| NFR-OFF-01 | Tracking logs (ngủ, ăn, tã, supplement, medicine) hoạt động offline | WatermelonDB local |
| NFR-OFF-02 | Checklist hoạt động offline | Local state + sync |
| NFR-OFF-03 | Emergency info hoạt động offline | Static cache |
| NFR-OFF-04 | Recipes top 50 + favorites cached offline | AsyncStorage/MMKV |
| NFR-OFF-05 | Conflict resolution: UUID + timestamp merge | Không overwrite |
| NFR-OFF-06 | Auto-sync khi online | Background sync |
| NFR-OFF-07 | Hiển thị pending sync count | UI indicator |

### NFR-COMPAT: Tương thích

| ID | Requirement |
|----|-------------|
| NFR-COMPAT-01 | iOS 16+ |
| NFR-COMPAT-02 | Android 10+ (API 29) |
| NFR-COMPAT-03 | iPhone SE (320pt width) → iPhone 16 Pro Max (430pt width) |
| NFR-COMPAT-04 | Notch, Dynamic Island, Home Indicator support |
| NFR-COMPAT-05 | Vietnamese keyboard input (dấu) |

### NFR-MAINTAIN: Bảo trì

| ID | Requirement |
|----|-------------|
| NFR-MAINT-01 | TypeScript strict mode |
| NFR-MAINT-02 | ESLint + Prettier |
| NFR-MAINT-03 | Atomic Design component architecture |
| NFR-MAINT-04 | TanStack Query cho server state (cache, invalidation) |
| NFR-MAINT-05 | Zustand cho client state (minimal, no boilerplate) |
| NFR-MAINT-06 | Expo EAS Build + EAS Update (OTA updates) |
| NFR-MAINT-07 | Supabase migrations versioned |

---

## 12. API Specifications

### 12.1 Supabase Client Queries (Key patterns)

```typescript
// Pattern: All queries go through Supabase JS client
// RLS ensures data isolation — no manual family_id filter needed

// Growth Records
supabase.from("growth_records")
  .select("*")
  .eq("child_id", childId)
  .order("date", { ascending: false })

// Checklist for today
supabase.from("checklist_tasks")
  .select(`*, checklist_completions!inner(*)`)
  .eq("child_id", childId)
  .eq("is_active", true)
  .eq("checklist_completions.date", today)

// Recipes filtered by age + allergens
supabase.from("recipes")
  .select(`*, recipe_allergens(allergen)`)
  .lte("age_month_min", childAgeMonths)
  .gte("age_month_max", childAgeMonths)
  .not("recipe_allergens.allergen", "in", childAllergens)

// Vaccines with records
supabase.from("vaccines")
  .select(`*, vaccination_records(*)`)
  .eq("vaccination_records.child_id", childId)
  .order("sort_order")
```

### 12.2 Edge Functions (Supabase)

| Function | Method | Input | Output | Ghi chú |
|----------|--------|-------|--------|---------|
| `ai-chat` | POST | `{ session_id, message, child_context }` | SSE stream: `{ role, content, citations }` | GLM-4.7 proxy |
| `ai-meal-plan` | POST | `{ child_id, preferences }` | `{ plan_data, nutrition_summary }` | 7-day meal plan |
| `ai-activity-suggest` | POST | `{ child_id }` | `{ activities: Activity[] }` | Daily suggestions |
| `ai-insight` | POST | `{ child_id, period }` | `{ summary, recommendations }` | Weekly/monthly |
| `shopee-search` | GET | `{ keyword }` | `{ deep_link_url }` | Affiliate redirect |
| `generate-invite` | POST | `{ family_id }` | `{ invite_code }` | 8-char code |

### 12.3 Realtime Subscriptions

```typescript
// Family member adds a log → other members see update
supabase.channel("family-updates")
  .on("postgres_changes", {
    event: "INSERT",
    schema: "public",
    table: "feeding_logs",
    filter: `child_id=eq.${childId}`
  }, handleNewLog)
  .subscribe()

// Notification received
supabase.channel("notifications")
  .on("postgres_changes", {
    event: "INSERT",
    schema: "public",
    table: "notifications",
    filter: `user_id=eq.${userId}`
  }, handleNotification)
  .subscribe()
```

---

## 13. Content Requirements

### 13.1 Seed Data (Phase 0 — Done)

| Content | Count | Source | Status |
|---------|-------|--------|--------|
| Vaccines | 34 | BYT Vietnam | ✅ Seeded |
| Supplements | 10 | WHO/BYT | ✅ Seeded |
| Milestones | 60 | WHO/CDC | ✅ Seeded |

### 13.2 Content Pipeline (Phase 1-2)

| Content | Target Count | Source | Method |
|---------|-------------|--------|--------|
| Recipes | 300+ | Viện Dinh dưỡng, WHO, AAP | AI generate → review → approve |
| Activities | 200+ | Montessori, CDC, research | AI generate → review → approve |
| Articles | 500+ | WHO, BYT, PubMed, books | AI generate → review → approve |
| Flashcard sets | 50+ (1000+ cards) | Glenn Doman, Montessori | Manual + AI |
| WHO Growth Data | 8 tables (M/F × 4 metrics) | WHO Anthro | Static JSON import |

### 13.3 WHO Growth Standards Data

```
Data cần import (static JSON):
├── wfa-boys.json      (weight-for-age, male, 0-60 months)
├── wfa-girls.json     (weight-for-age, female)
├── lhfa-boys.json     (length/height-for-age, male)
├── lhfa-girls.json    (length/height-for-age, female)
├── hcfa-boys.json     (head-circumference-for-age, male)
├── hcfa-girls.json    (head-circumference-for-age, female)
├── wfh-boys.json      (weight-for-height, male)
└── wfh-girls.json     (weight-for-height, female)

Mỗi file: array of { month, P3, P15, P50, P85, P97, SD_neg3, SD_neg2, SD_0, SD_2, SD_3 }
Source: https://www.who.int/tools/child-growth-standards/standards
```

---

## 14. Testing Strategy

### 14.1 Test Types

| Type | Scope | Tools | Coverage Target |
|------|-------|-------|----------------|
| Unit | Utility functions, hooks | Jest + React Native Testing Library | > 70% |
| Component | UI components render + interaction | React Native Testing Library | Key components |
| Integration | Supabase queries, data flow | Jest + Supabase local | Key flows |
| E2E | Full user flows | Detox hoặc Maestro | 5 critical flows |
| Visual | UI regression | Storybook + Chromatic | P2 |

### 14.2 Critical E2E Flows

1. **Auth flow**: Phone → OTP → PIN → Profile → Family → Add Child → Home
2. **Check task flow**: Home → Check supplement → Verify log created
3. **Feeding log flow**: Home → Check feeding → QuickLog → Verify log
4. **Growth entry flow**: Tracker → Enter weight/height → Verify chart update
5. **AI Chat flow**: More → AI Chat → Send message → Receive response

---

## 15. Deployment & Release

### 15.1 Environments

| Env | Supabase | Build | Distribution |
|-----|----------|-------|--------------|
| Local | `npx supabase start` (Docker) | Expo Dev Client | Expo Go / Dev Build |
| Staging | Supabase Cloud (staging project) | EAS Build (internal) | TestFlight / Internal |
| Production | Supabase Cloud (prod project) | EAS Build (production) | App Store / TestFlight |

### 15.2 Release Process

```
1. Develop on feature branch
2. PR → Code review
3. Merge to main
4. EAS Build → Internal TestFlight
5. Manual QA on TestFlight
6. Promote to Production (EAS Submit)
```

### 15.3 OTA Updates

- Expo EAS Update cho JS-only changes
- Full rebuild chỉ khi native module thay đổi
- Rollback capability via EAS Update

---

## 16. Risks & Mitigations

| Risk | Impact | Probability | Mitigation |
|------|--------|------------|------------|
| SMS OTP cost high | Medium | Medium | Rate limit + test OTP cho dev |
| GLM-4.7 API latency high | High | Medium | Loading states, cache responses, fallback messages |
| Supabase free tier limits | Medium | Low | Monitor usage, upgrade khi cần |
| Content quality (AI-generated) | High | Medium | Review pipeline, citations required |
| Offline sync conflicts | Medium | Low | UUID + timestamp merge, conflict UI |
| Vietnamese font rendering | Low | Low | Test trên nhiều devices, custom fonts |
| WHO data accuracy | High | Low | Verify against official WHO Anthro tool |
| App Store rejection | High | Low | Follow guidelines, disclaimer y khoa rõ ràng |

---

## Appendix A: Glossary

| Term | Definition |
|------|-----------|
| DOB | Date of Birth — Ngày sinh |
| RLS | Row Level Security — Bảo mật cấp hàng |
| OTP | One-Time Password — Mã xác minh 1 lần |
| PIN | Personal Identification Number — Mã cá nhân |
| BYT | Bộ Y Tế Việt Nam |
| WHO | World Health Organization |
| CDC | Centers for Disease Control and Prevention |
| BLW | Baby-Led Weaning — Ăn dặm tự chỉ huy |
| FAB | Floating Action Button |
| SSE | Server-Sent Events |
| P50 | Percentile thứ 50 (trung vị) |
| Corrected Age | Tuổi hiệu chỉnh cho bé sinh thiếu tháng |
