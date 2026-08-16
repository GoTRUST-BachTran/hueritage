# Feature Development Workflow — Solo Dev Pipeline

## Tổng quan

Pipeline phát triển feature cho solo developer. Gọn nhẹ nhưng đầy đủ các bước đảm bảo chất lượng.

**Pipeline**: `@pm` → `@dev-travel` / `@dev-habana` → `@qa` → `@privacy` (conditional) → `@devops` → `@docs`

---

## Phase 1: Plan (`@pm`)

Xác định scope và tạo task trong kanban.

### Checklist
- [ ] Viết user story: "Là [ai], tôi muốn [gì], để [mục đích]"
- [ ] Xác định acceptance criteria (ít nhất 2-3 điều kiện)
- [ ] Estimate effort: S (< 2h) / M (2-8h) / L (> 1 ngày)
- [ ] Tạo card trong kanban (TODO column)
- [ ] Nếu liên quan nhiều domain → tách thành sub-tasks

### Output
- Kanban card với title, description, acceptance criteria, estimate

---

## Phase 2: Design (nếu có UI change)

### Checklist
- [ ] Sketch wireframe (giấy hoặc Figma)
- [ ] Review UX flow: user bấm gì → thấy gì → kết quả gì
- [ ] Xác định components cần tạo/sửa
- [ ] **HaBaNa**: Review mobile UX — touch targets >= 44px, scroll behavior, offline state
- [ ] **Travel**: Review responsive layout — desktop + tablet

### Output
- Wireframe hoặc mô tả UI flow
- Danh sách components affected

---

## Phase 3: Implement (`@dev-travel` / `@dev-habana`)

### Travel (Express + Prisma + React)
```bash
# 1. Tạo branch
git checkout -b feat/<tên-feature>

# 2. Backend first (nếu cần API)
cd apps/travel/backend
# - Thêm Prisma model nếu cần → chạy workflow database-change.md
# - Tạo route + controller + service
# - Viết validation (express-validator hoặc zod)

# 3. Frontend
cd apps/travel/frontend
# - Tạo/sửa components
# - Kết nối API
# - Handle loading/error states
```

### HaBaNa (React Native + Expo + Supabase)
```bash
# 1. Tạo branch
git checkout -b feat/<tên-feature>

# 2. Database (nếu cần)
# → Chạy workflow database-change.md (Supabase path)

# 3. App code
cd apps/habana
# - Tạo/sửa screens + components
# - Kết nối Supabase client
# - Handle offline state
# - Test trên Expo Go
```

### Coding Standards
- [ ] Không hardcode secrets — dùng env vars
- [ ] Error handling cho mọi API call
- [ ] TypeScript strict — không dùng `any`
- [ ] **HaBaNa**: Không log PII (tên bé, ngày sinh, dữ liệu sức khỏe)

---

## Phase 4: Self Code Review (`@qa`)

Review code của chính mình trước khi merge. Đọc diff như thể reviewer khác viết.

### Checklist chung
- [ ] Đọc lại toàn bộ diff (`git diff main...HEAD`)
- [ ] Không có `console.log` / debug code còn sót
- [ ] Không có TODO không giải quyết
- [ ] Không có secrets / credentials trong code
- [ ] Tên biến/hàm rõ ràng, consistent
- [ ] Error messages có ý nghĩa cho user

### Backend checklist
- [ ] Input validation đầy đủ
- [ ] SQL injection / NoSQL injection safe
- [ ] Authentication/Authorization check đúng endpoint
- [ ] Response format consistent (status code, error shape)

### Frontend checklist
- [ ] Loading states hiển thị đúng
- [ ] Error states có fallback UI
- [ ] Không có memory leak (cleanup useEffect)
- [ ] Accessible: aria-labels, keyboard navigation (web)

---

## Phase 5: Test (`@qa`)

### Travel
```bash
cd apps/travel/backend && npm test
cd apps/travel/frontend && npm test
```

### HaBaNa
```bash
cd apps/habana && npm test
```

### Checklist
- [ ] Unit tests pass 100%
- [ ] Test coverage không giảm so với trước
- [ ] Manual test happy path
- [ ] Manual test edge cases (empty state, long text, special chars)
- [ ] **Travel**: Test trên browser (Chrome)
- [ ] **HaBaNa**: Test trên Expo Go (iOS + Android nếu có)

---

## Phase 6: Privacy Check — HaBaNa only (`@privacy`)

> Chỉ chạy khi feature liên quan đến dữ liệu cá nhân của bé hoặc phụ huynh.

### Checklist
- [ ] Chạy `privacy_scan` skill
- [ ] PII không lưu plain text ngoài Supabase (có RLS)
- [ ] Không gửi PII lên analytics / crash reporting
- [ ] Consent flow hoạt động đúng nếu thu thập data mới
- [ ] Data retention: user có thể xóa data của mình

> Chi tiết: xem workflow `privacy-audit.md`

---

## Phase 7: Deploy (`@devops`)

### Travel
```bash
# Merge vào main
git checkout main && git merge feat/<tên-feature>

# Deploy theo workflow deploy.md
cd apps/travel && docker compose up -d --build
```

### HaBaNa
- **Code-only change** → OTA update via `eas update`
- **Native change** (new SDK, permissions, native modules) → New build via `eas build`

> Chi tiết: xem workflow `mobile-release.md`

---

## Phase 8: Update Docs (`@docs`)

### Checklist
- [ ] Cập nhật README nếu có thay đổi setup/config
- [ ] Cập nhật API docs nếu có endpoint mới/sửa
- [ ] Cập nhật kanban card → DONE column
- [ ] Ghi chú trong CHANGELOG (nếu có)
- [ ] **HaBaNa**: Cập nhật app description nếu feature visible cho user

---

## Decision Tree nhanh

```
Feature mới?
├── Có thay đổi DB schema?
│   └── Có → Chạy database-change.md trước
├── Có thay đổi UI?
│   └── Có → Phase 2 (Design) bắt buộc
├── Là HaBaNa + liên quan PII?
│   └── Có → Phase 6 (Privacy) bắt buộc
├── Có thay đổi native code (HaBaNa)?
│   └── Có → Dùng mobile-release.md thay vì OTA
└── Deploy
    ├── Travel → docker compose up --build
    └── HaBaNa → eas update (OTA) hoặc eas build (native)
```
