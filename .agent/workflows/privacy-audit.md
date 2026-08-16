# Privacy Audit Workflow

## Tổng quan

Quy trình kiểm tra privacy cho HaBaNa BabyCare — app chăm sóc trẻ 0-36 tháng, thu thập dữ liệu nhạy cảm về trẻ em và phụ huynh.

**Skills**: `privacy_scan`, `supabase_rls_check`

**Khi nào chạy audit:**
- Mỗi release có thay đổi data handling
- Thêm third-party SDK mới
- Thay đổi authentication / authorization flow
- Thêm feature thu thập data mới
- Ít nhất 1 lần / quý (scheduled)

---

## Phase 1: PII Code Scan

Quét codebase tìm vi phạm privacy.

### Chạy scan
```bash
cd apps/habana

# Chạy privacy_scan skill
# Tìm các pattern nguy hiểm trong code
```

### Checklist
- [ ] Không có PII trong log statements (`console.log`, logger)
- [ ] Không có PII trong error messages gửi về crash reporting
- [ ] Không có PII trong analytics events
- [ ] Không có PII hardcoded trong code (test data với tên/ngày sinh thật)
- [ ] Không có PII trong URL parameters (dùng POST body thay vì GET params)
- [ ] AsyncStorage / SecureStore: PII chỉ lưu trong SecureStore (encrypted)
- [ ] Không gửi PII qua HTTP (chỉ HTTPS)

### PII trong HaBaNa bao gồm:
| Loại | Ví dụ | Mức nhạy cảm |
|------|-------|---------------|
| Thông tin bé | Tên, ngày sinh, giới tính, ảnh | **Cao** |
| Dữ liệu sức khỏe | Cân nặng, chiều cao, tiêm chủng, bệnh lý | **Rất cao** |
| Thông tin phụ huynh | Email, SĐT, tên | Trung bình |
| Dữ liệu sử dụng | Thói quen ăn, ngủ, hoạt động | Cao |

---

## Phase 2: RLS Verification

Xác minh Row Level Security trên Supabase bảo vệ đúng data.

### Chạy kiểm tra
```bash
cd apps/habana

# Chạy supabase_rls_check skill

# Manual check: list tất cả tables và RLS status
supabase db lint
```

### Checklist
- [ ] Mọi table chứa user data đều có RLS enabled
- [ ] Policy pattern: `auth.uid() = user_id` cho user-owned data
- [ ] Không có policy `USING (true)` trên table PII
- [ ] Storage buckets có RLS policies riêng (ảnh bé)
- [ ] Edge Functions validate auth trước khi truy cập data
- [ ] Service role key KHÔNG nằm trong client code

### Test RLS thực tế
```sql
-- Đăng nhập với user A
-- Thử SELECT data của user B → phải trả về 0 rows
-- Thử UPDATE data của user B → phải bị denied
-- Thử DELETE data của user B → phải bị denied
```

---

## Phase 3: Consent Flow Review

Xác minh app thu thập consent đúng cách.

### Checklist
- [ ] **First launch**: Hiển thị Privacy Policy trước khi thu thập bất kỳ data nào
- [ ] **Registration**: User phải đồng ý Terms + Privacy Policy (checkbox, không pre-checked)
- [ ] **Data mới**: Khi thu thập loại data mới, hiện consent prompt riêng
- [ ] **Ảnh bé**: Xin quyền camera/gallery với giải thích rõ ràng
- [ ] **Notifications**: Xin quyền push notification với giải thích lý do
- [ ] **Location**: Không thu thập (nếu không cần) hoặc xin consent rõ ràng
- [ ] Consent records được lưu lại (timestamp + version of policy agreed to)
- [ ] User có thể rút consent bất kỳ lúc nào trong Settings

### Data Subject Rights (PDPA Vietnam)
- [ ] **Quyền truy cập**: User xem được toàn bộ data của mình
- [ ] **Quyền chỉnh sửa**: User sửa được thông tin cá nhân
- [ ] **Quyền xóa**: User xóa được tài khoản + toàn bộ data
- [ ] **Quyền rút consent**: User tắt được từng loại data collection
- [ ] **Quyền di chuyển data**: User export được data (JSON/CSV)

---

## Phase 4: App Store Compliance Check

### Apple App Store
- [ ] Privacy Nutrition Labels chính xác trên App Store Connect:
  - Data Used to Track You: liệt kê đầy đủ
  - Data Linked to You: liệt kê đầy đủ
  - Data Not Linked to You: liệt kê đầy đủ
- [ ] App Privacy Report (iOS 15.2+): không có unexpected network calls
- [ ] Nếu target trẻ em: tuân thủ Apple Kids Category guidelines
- [ ] App Tracking Transparency: hiện ATT prompt nếu dùng IDFA

### Google Play
- [ ] Data Safety section chính xác
- [ ] Families Policy compliance (nếu applicable)
- [ ] Không thu thập AD_ID nếu target trẻ em
- [ ] Privacy Policy URL accessible và up-to-date

### Chung
- [ ] Privacy Policy URL trong app.json còn hoạt động
- [ ] Privacy Policy cập nhật phản ánh đúng data practices hiện tại
- [ ] Terms of Service cập nhật
- [ ] Contact info cho privacy questions có trong policy

---

## Phase 5: Generate Report

### Report Format

```markdown
# Privacy Audit Report — HaBaNa BabyCare
**Ngày audit**: YYYY-MM-DD
**Version**: x.y.z
**Auditor**: [Tên]

## Tóm tắt
- Tổng số findings: X
- Critical: X | High: X | Medium: X | Low: X
- Status: PASS / FAIL / CONDITIONAL PASS

## PII Code Scan
| # | Finding | Severity | File | Status |
|---|---------|----------|------|--------|
| 1 | Console.log chứa email | High | src/screens/Profile.tsx:42 | Fixed |

## RLS Verification
| Table | RLS Enabled | Policies | Status |
|-------|-------------|----------|--------|
| baby_profiles | Yes | SELECT, INSERT, UPDATE, DELETE | OK |
| growth_records | Yes | SELECT, INSERT, UPDATE, DELETE | OK |

## Consent Flow
| Flow | Implemented | Tested | Status |
|------|-------------|--------|--------|
| First launch privacy | Yes | Yes | OK |
| Registration consent | Yes | Yes | OK |
| Data deletion | Yes | No | PENDING |

## App Store Compliance
- iOS Nutrition Labels: OK / Needs Update
- Google Data Safety: OK / Needs Update
- Privacy Policy: Current / Outdated

## Action Items
| # | Action | Priority | Deadline |
|---|--------|----------|----------|
| 1 | Remove PII from crash logs | Critical | Trước release |
| 2 | Update Nutrition Labels | Medium | Trước submit |

## Sign-off
- [ ] Tất cả Critical findings đã fix
- [ ] Audit report lưu tại: docs/privacy/audit-YYYY-MM-DD.md
```

---

## PDPA Vietnam Compliance Checklist

> Nghị định 13/2023/ND-CP về Bảo vệ Dữ liệu Cá nhân.

### Nguyên tắc
- [ ] **Hợp pháp**: Có cơ sở pháp lý để xử lý data (consent)
- [ ] **Mục đích rõ ràng**: Chỉ thu thập data cho mục đích đã thông báo
- [ ] **Tối thiểu**: Chỉ thu thập data cần thiết, không thừa
- [ ] **Chính xác**: Đảm bảo data chính xác, cập nhật
- [ ] **Bảo mật**: Biện pháp kỹ thuật bảo vệ data (encryption, RLS)
- [ ] **Giới hạn lưu trữ**: Không giữ data lâu hơn cần thiết
- [ ] **Trách nhiệm**: Có thể chứng minh tuân thủ

### Dữ liệu nhạy cảm (HaBaNa specific)
- [ ] Dữ liệu sức khỏe trẻ em = **dữ liệu nhạy cảm** theo PDPA
- [ ] Cần consent riêng cho xử lý dữ liệu nhạy cảm
- [ ] Đánh giá tác động (DPIA) nếu xử lý quy mô lớn
- [ ] Không chia sẻ với bên thứ ba khi chưa có consent

### Cross-border Transfer
- [ ] Supabase region: xác nhận data stored ở đâu
- [ ] Nếu data ra ngoài Việt Nam: cần consent + đánh giá tác động
- [ ] Document data flow: app → Supabase → backup location

---

## Lịch Audit Định Kỳ

| Tần suất | Hoạt động |
|----------|-----------|
| Mỗi release | Phase 1 (PII scan) + Phase 2 (RLS check) |
| Mỗi quý | Full audit (Phase 1-5) |
| Khi thêm SDK mới | Phase 1 + Phase 4 |
| Khi thay đổi data flow | Full audit |
