# HaBaNa BabyCare - Test Cases

> Cập nhật: 2026-03-17
> Phiên bản: Sprint 6 (Offline + Polish)

## Test Account

| Field | Value |
|-------|-------|
| Phone | `0969427306` |
| OTP Code | `000000` (local dev) |
| PIN | Tự tạo khi onboarding |

> Khi Supabase local chạy, OTP `000000` sẽ tự động verify cho số `+84969427306`.

---

## TC-01: Auth Flow

### TC-01.1: Welcome Screen
- [ ] App launch hiện Welcome screen với logo + nút "Bắt đầu"
- [ ] Nhấn "Bắt đầu" → chuyển sang Phone screen

### TC-01.2: Phone Input
- [ ] Nhập `0969427306` → hiển thị formatted
- [ ] Nhấn "Gửi mã" → loading state → chuyển sang OTP screen
- [ ] Nhập số không hợp lệ (< 10 digits) → hiện Alert lỗi
- [ ] Nhập số rỗng → hiện Alert lỗi

### TC-01.3: OTP Verification
- [ ] 6 ô input hiện đúng, auto-focus ô đầu
- [ ] Nhập từng số → auto-advance sang ô tiếp theo
- [ ] Backspace → quay lại ô trước
- [ ] Nhập đúng OTP `000000` → auto-verify → chuyển PIN Create
- [ ] Nhập sai OTP → hiện Alert lỗi
- [ ] Resend timer: 60s countdown, nút "Gửi lại" disabled → enabled khi hết timer

### TC-01.4: PIN Create
- [ ] Hiện number pad + 6 dots
- [ ] Nhập 6 số → chuyển sang "Xác nhận PIN"
- [ ] Nhập xác nhận khớp → lưu vào SecureStore → chuyển Profile Setup
- [ ] Nhập xác nhận không khớp → hiện lỗi → reset về bước nhập PIN

### TC-01.5: Profile Setup
- [ ] Form hiện: tên + 4 role buttons (Mẹ/Bố/Bà/Ông)
- [ ] Không nhập tên + nhấn tiếp → Alert lỗi
- [ ] Không chọn role + nhấn tiếp → Alert lỗi
- [ ] Nhập tên + chọn role → lưu profile → chuyển Family screen

### TC-01.6: PIN Login (returning user)
- [ ] App launch với session còn valid → hiện PIN Login
- [ ] Nhập đúng PIN → vào Home
- [ ] Nhập sai PIN → hiện lỗi, không vào được

---

## TC-02: Onboarding Flow

### TC-02.1: Family Setup
- [ ] Hiện form nhập tên gia đình
- [ ] Nhập tên → nhấn tiếp → tạo family + family_member → chuyển Add Child
- [ ] Tên rỗng → Alert lỗi

### TC-02.2: Add Child
- [ ] Avatar picker → mở gallery → chọn ảnh → hiện preview tròn
- [ ] Nhập tên (bắt buộc), nickname (tuỳ chọn)
- [ ] Chọn giới tính: Con trai (xanh) / Con gái (đỏ)
- [ ] Nhập DOB format `dd/MM/yyyy` → parse đúng sang ISO
- [ ] Thiếu tên → Alert lỗi
- [ ] Thiếu giới tính → Alert lỗi
- [ ] Thiếu DOB → Alert lỗi
- [ ] Submit thành công → upload avatar lên Supabase Storage → tạo record → chuyển Routine Setup

### TC-02.3: Routine Setup
- [ ] 8 routine items hiện đầy đủ, mặc định tất cả được chọn
- [ ] Nhấn item → toggle bỏ chọn (mất checkmark xanh)
- [ ] Nhấn lại → chọn lại
- [ ] Nhấn "Hoàn tất" → lưu preferences vào Zustand → chuyển Home

---

## TC-03: Home Tab

### TC-03.1: Layout & Header
- [ ] Greeting hiện tên user ("Chào [tên]!")
- [ ] Bell icon góc phải, có badge đỏ nếu unread > 0
- [ ] Nhấn bell → chuyển Notifications screen

### TC-03.2: Child Switcher
- [ ] Hiện danh sách children horizontal scroll
- [ ] Child đang active có highlight
- [ ] Nhấn child khác → switch → tất cả data refresh theo child mới

### TC-03.3: Summary Cards
- [ ] 4 cards: Sleep, Feeding, Diaper, Vitamin
- [ ] Hiện đúng số liệu hôm nay (0 nếu chưa có data)
- [ ] Horizontal scroll nếu overflow

### TC-03.4: Daily Checklist
- [ ] Progress ring hiện % hoàn thành
- [ ] Hiện tối đa 3 tasks
- [ ] "Xem tất cả" → chuyển Checklist screen
- [ ] Toggle task → haptic feedback + update state

### TC-03.5: Quick Actions
- [ ] 4 buttons: Feed, Sleep Timer, Diaper, Vitamins
- [ ] Feed → Quick Feed modal
- [ ] Sleep Timer → Sleep Timer modal
- [ ] Diaper → Quick Diaper modal

---

## TC-04: Tracker Tab

### TC-04.1: Main Screen
- [ ] 4 quick links: Checklist, Sleep, Diaper, Feeding
- [ ] 5 tab buttons: Vitamin, Growth, Milestone, Vaccine, Health
- [ ] Tab switch thay đổi content

### TC-04.2: Supplements (Vitamin Tab)
- [ ] Active supplements list hiện tên + liều
- [ ] 3 status buttons: Taken (✓), Missed (✗), Postponed (⏸)
- [ ] Nhấn status → toast feedback + cập nhật
- [ ] Long press → deactivate supplement
- [ ] Add section: inactive presets có nút + để activate
- [ ] Activate → thêm vào active list

### TC-04.3: Feeding Screen
- [ ] Pull-to-refresh hoạt động (RefreshControl)
- [ ] Stats cards: Tổng bữa, Bú mẹ, Tổng thời gian bú, Sữa bình ml
- [ ] **Quick add**: 4 buttons (Bú mẹ, Bình sữa, Ăn dặm, Uống nước)
  - [ ] Nhấn → haptic → insert → toast "Đã ghi nhận"
- [ ] **Detailed add**: Nhấn "Ghi chi tiết" → expand form
  - [ ] Breast mode: chọn bên (T/P/Cả hai) + thời gian phút
  - [ ] Bottle mode: lượng ml + loại sữa (Công thức / Sữa mẹ vắt)
  - [ ] Solid mode: bữa (Sáng/Trưa/Tối/Vặt) + lượng ăn + phản ứng
  - [ ] Notes field
  - [ ] Lưu → reset form + toast
  - [ ] Huỷ → đóng form
- [ ] **Today's logs**: hiện danh sách theo thời gian mới nhất
  - [ ] Mỗi row: emoji, label, time, details
  - [ ] Nhấn trash → Alert confirm → xoá → toast
- [ ] Empty state khi chưa có log

### TC-04.4: Sleep Screen
- [ ] Pull-to-refresh hoạt động
- [ ] Stats: Tổng hôm nay, Giấc đêm, Giấc ngày (count), TB 7 ngày
- [ ] Timer button → route to Sleep Timer modal
- [ ] **Quick nap**: 4 buttons (15p, 30p, 45p, 60p)
  - [ ] Nhấn → haptic → insert log kết thúc "vừa xong" → toast
- [ ] **Manual add**: Nap/Night toggle + quality selection + Lưu/Huỷ
- [ ] **Today's logs**: Moon/Sun icon, time range, duration, quality badge
  - [ ] Xoá: Alert → confirm → xoá

### TC-04.5: Diaper Screen
- [ ] Pull-to-refresh hoạt động
- [ ] **Alerts**:
  - [ ] Low wet alert (< 4 wet diapers) hiện cảnh báo đỏ
  - [ ] Abnormal color alert (white/red/black) hiện cảnh báo đỏ
- [ ] Stats: Tổng, Ướt, Bẩn, TB 7 ngày
- [ ] **Quick add**: 3 buttons (Ướt, Bẩn, Cả hai)
- [ ] **Detailed add**: Chọn type → nếu dirty/both → hiện:
  - [ ] Stool color (6 options, 3 alert colors)
  - [ ] Consistency (4 options)
  - [ ] Lưu/Huỷ
- [ ] **Today's logs**: emoji, type, time, color badge, consistency badge

### TC-04.6: Growth Screen
- [ ] Stats: Cân nặng, Chiều cao, Vòng đầu, WHO percentile
- [ ] WHO percentile zone interpretation
- [ ] Add record: weight (kg), height (cm), head (cm)
- [ ] History list: date, measurements, delete

### TC-04.7: Milestones Screen
- [ ] Progress ring: achieved/total relevant
- [ ] 3 tabs: Current, Upcoming, Past
- [ ] Grouped by dev area (6 areas)
- [ ] Each milestone: checkbox, name, description, age range
- [ ] Toggle milestone → haptic → update achieved status

### TC-04.8: Vaccines Screen
- [ ] Stats: Done/Total, Overdue, Remaining
- [ ] Timeline by month (0, 3, 6, 12, 18, 24...)
- [ ] Status icons: ✓ done, ✗ skipped, ⏱ upcoming, ⚠ overdue
- [ ] Free/Paid badge
- [ ] Expand row → form: batch number, location
- [ ] Mark done / Skip buttons

### TC-04.9: Health Screen
- [ ] 3 tabs: Symptoms, Doctor Visits, Medicines
- [ ] **Symptoms**: common symptoms pills, temperature input, severity, notes
- [ ] **Doctor Visits**: form + history list
- [ ] **Medicines**: active list + stop button + add form + past medicines

### TC-04.10: Checklist Screen
- [ ] Progress ring + completion count
- [ ] Streak display (🔥 N ngày)
- [ ] Pending tasks (checkbox + title)
- [ ] Done tasks (strikethrough)
- [ ] Add custom task → inline form
- [ ] Delete only custom tasks

---

## TC-05: Nutrition Tab

### TC-05.1: Main Screen
- [ ] Quick stats: Testing/Safe/Allergic food counts
- [ ] 4 menu cards navigate correctly:
  - [ ] Nhật ký ăn → Tracker/Feeding
  - [ ] Công thức → Recipes
  - [ ] Thực phẩm mới → Food Intro
  - [ ] Mua sắm → Shopping
- [ ] Age-based nutrition tips hiện đúng

### TC-05.2: Recipes Screen
- [ ] List recipes filtered by age
- [ ] Search by name
- [ ] Filter by category
- [ ] Recipe detail: ingredients, steps, allergen warnings

### TC-05.3: Food Introduction Screen
- [ ] Add new food: name, category, started_date
- [ ] 3-day tracking rule
- [ ] Status flow: testing → safe / allergic
- [ ] Reaction notes
- [ ] History with status badges

### TC-05.4: Shopping Screen
- [ ] Pull-to-refresh hoạt động
- [ ] **List picker**: view all lists, create new
- [ ] **Create list**: title input → save
- [ ] **Add items**: inline name + quantity
- [ ] **Toggle item**: checkbox → haptic → checked/unchecked
- [ ] **Progress ring**: checked/total ratio
- [ ] **Sections**: unchecked first, then checked (dimmed, strikethrough)
- [ ] **Clear checked**: xoá tất cả items đã mua
- [ ] **Delete list**: Alert confirm → xoá

---

## TC-06: Discover Tab

### TC-06.1: Main Screen
- [ ] Stats: Activities for age, Recently done
- [ ] 3 menu cards (Activities, Bài viết "Sắp có", Flashcards "Sắp có")
- [ ] Age-based dev tips

### TC-06.2: Activities Screen
- [ ] Area filter chips (6 areas)
- [ ] Activity cards: title, dev_area badge, difficulty badge, duration
- [ ] Expand → materials list, instructions
- [ ] "Đã chơi" button → haptic → log activity → toast

---

## TC-07: More Tab

### TC-07.1: Main Screen
- [ ] Profile card (avatar, name, role)
- [ ] Family section: name, member list, invite button (copy code)
- [ ] Children section: list + "Thêm bé" button
- [ ] Settings links: Change PIN, Notifications, AI Chat, Community
- [ ] Logout button → Alert confirm → signOut → redirect to Welcome

### TC-07.2: Notifications Screen
- [ ] 2 tabs: Inbox / Settings
- [ ] **Inbox**: list with unread dot, time, body
  - [ ] Tap → deep link to relevant screen
  - [ ] Long press → delete
  - [ ] "Mark all read" button
  - [ ] "Clear all" button
  - [ ] Pull-to-refresh
- [ ] **Settings**: toggle per notification type with descriptions

### TC-07.3: AI Chat Screen
- [ ] Session list view / new chat
- [ ] Message bubbles (user right, AI left)
- [ ] Quick question chips
- [ ] Typing indicator
- [ ] Delete session
- [ ] Disclaimer text

### TC-07.4: Community Q&A
- [ ] Tabs: All / Bookmarks
- [ ] Search bar + tag filter chips
- [ ] Pull-to-refresh
- [ ] QuestionCard: title, body preview, tags, meta (answers, votes, time)
- [ ] Tap → Question Detail
  - [ ] Full question display
  - [ ] Bookmark toggle
  - [ ] Answers sorted by votes
  - [ ] Vote buttons (up/down) with toggle logic
  - [ ] AI answer badge
  - [ ] Answer input + submit
- [ ] Ask Question screen:
  - [ ] Title (150 chars), Body (2000 chars)
  - [ ] Tag picker (max 5 from 14 suggestions)
  - [ ] Include age toggle
  - [ ] Submit → redirect to detail

---

## TC-08: Modals

### TC-08.1: Quick Feed Modal
- [ ] 4 feed type buttons
- [ ] Select → Save → insert feeding_log → toast → close modal

### TC-08.2: Quick Diaper Modal
- [ ] 3 diaper type buttons
- [ ] Select → Save → insert diaper_log → toast → close modal

### TC-08.3: Sleep Timer Modal
- [ ] Large timer display (00:00:00)
- [ ] "Bắt đầu ngủ" → timer starts counting → icon changes to Moon
- [ ] Timer ticks every second
- [ ] "Thức dậy" → stop timer → insert sleep_log → toast → close
- [ ] Close modal without stopping → timer should clean up (no memory leak)

---

## TC-09: Offline Mode & Sync

### TC-09.1: Network Detection
- [ ] Turn off WiFi → OfflineBanner hiện "Đang offline"
- [ ] Turn on WiFi → banner ẩn đi
- [ ] Banner animation smooth (FadeIn/FadeOut)

### TC-09.2: Offline Queue
- [ ] Tắt WiFi → thêm feeding log → toast "Đã ghi nhận" (optimistic)
- [ ] Log hiện ngay trong danh sách (temp ID)
- [ ] OfflineBanner hiện "N thay đổi chờ đồng bộ"
- [ ] Bật WiFi → auto-sync → banner biến mất
- [ ] Check Supabase → record đã được insert đúng

### TC-09.3: Offline Operations
- [ ] Offline insert (feeding, sleep, diaper) → queued + optimistic UI
- [ ] Offline delete → optimistic remove + queued
- [ ] Offline update (sleep end time) → queued
- [ ] Queue persists across app restart (AsyncStorage)

### TC-09.4: Sync Recovery
- [ ] Queue 3+ operations offline → bật WiFi → tất cả sync thành công
- [ ] App foreground từ background → trigger sync nếu có pending
- [ ] Failed sync (3 retries) → item stays in queue

### TC-09.5: Error Boundary
- [ ] Simulate crash → ErrorBoundary hiện message + retry button
- [ ] Nhấn retry → reload component

---

## TC-10: Pull-to-Refresh

- [ ] **Feeding screen**: kéo xuống → RefreshControl hiện → data reload
- [ ] **Sleep screen**: kéo xuống → data reload
- [ ] **Diaper screen**: kéo xuống → data reload
- [ ] **Shopping screen**: kéo xuống → data reload
- [ ] **Community screen**: kéo xuống → data reload
- [ ] **Notifications screen**: kéo xuống → data reload

---

## TC-11: Multi-Child Support

### TC-11.1: Switch Child
- [ ] Home tab → nhấn child khác → tất cả data thay đổi
- [ ] Tracker screens → data theo active child
- [ ] Nutrition stats → theo active child

### TC-11.2: Add Second Child
- [ ] More tab → "Thêm bé" → onboarding add-child flow
- [ ] Quay lại → child mới xuất hiện trong switcher

---

## TC-12: Edge Cases

### TC-12.1: Empty States
- [ ] New user, chưa có data → empty states hiện đúng cho mọi screen
- [ ] Feeding: "Chưa có bữa ăn"
- [ ] Sleep: "Chưa có giấc ngủ"
- [ ] Diaper: "Chưa có ghi nhận"
- [ ] Shopping: "Chưa có danh sách"
- [ ] Checklist: "Chưa có task"

### TC-12.2: Date Boundaries
- [ ] Logs ghi lúc 23:59 → hiện đúng ngày hôm nay
- [ ] Logs từ hôm qua → KHÔNG hiện trong "Hôm nay"
- [ ] "TB 7 ngày" tính đúng (tổng / 7)

### TC-12.3: Data Validation
- [ ] Growth: weight/height/head phải > 0
- [ ] Feeding: duration/amount phải là số hợp lệ
- [ ] DOB: format dd/MM/yyyy parse đúng

### TC-12.4: Navigation
- [ ] Back button trên mọi detail screen hoạt động
- [ ] Deep link từ notification → đúng screen
- [ ] Modal close (X button) hoạt động
- [ ] Tab switch giữ state (không reset scroll position)

### TC-12.5: Performance
- [ ] App launch → splash screen → home < 3s
- [ ] Tab switch smooth, không lag
- [ ] Long list scroll (50+ items) smooth
- [ ] Haptic feedback responsive, không delay

---

## TC-13: Notification Badge

- [ ] Unread > 0 → badge đỏ trên More tab icon
- [ ] Unread > 9 → hiện "9+"
- [ ] Unread = 0 → không có badge
- [ ] Home bell icon cũng hiện badge
- [ ] Mark all read → badge biến mất

---

## Smoke Test Checklist (Quick Verification)

Dùng để verify nhanh sau mỗi deploy:

1. [ ] Login bằng OTP → vào Home
2. [ ] Quick feed → log xuất hiện
3. [ ] Quick diaper → log xuất hiện
4. [ ] Sleep timer → start/stop → log xuất hiện
5. [ ] Checklist → toggle task
6. [ ] Pull-to-refresh trên Feeding
7. [ ] Switch child → data thay đổi
8. [ ] Tắt WiFi → thêm log → bật WiFi → sync thành công
9. [ ] Notifications tab → mark all read
10. [ ] Logout → về Welcome screen
