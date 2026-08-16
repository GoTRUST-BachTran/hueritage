# Mobile Release Workflow — HaBaNa BabyCare

## Tổng quan

Quy trình release app HaBaNa (React Native + Expo + Supabase) lên App Store và Google Play.

**Skills**: `expo_build_preflight`, `privacy_scan`, `mobile_ux_review`

---

## Decision Tree: OTA vs Native Build

```
Thay đổi gì?
├── Chỉ JS/TS code (screens, logic, styles, assets nhỏ)
│   └── → OTA Update (eas update) — không cần review store
├── Thêm/sửa native module hoặc Expo SDK version
│   └── → Native Build (eas build) — cần submit store
├── Thay đổi app.json (permissions, splash, icon)
│   └── → Native Build
├── Thêm native dependency (react-native-*)
│   └── → Native Build
└── Không chắc?
    └── → Native Build (an toàn hơn)
```

---

## Phase 1: Pre-release Check

### Version Bumping

```bash
cd apps/habana

# Xem version hiện tại
cat app.json | grep -E '"version"|"buildNumber"|"versionCode"'

# Quy tắc version:
# - Patch (1.0.x): bug fix, minor UI tweak
# - Minor (1.x.0): feature mới
# - Major (x.0.0): breaking change, redesign lớn
```

**Cập nhật trong `app.json`:**
- `expo.version`: semver (VD: "1.2.0")
- `expo.ios.buildNumber`: tăng 1 mỗi lần submit App Store
- `expo.android.versionCode`: tăng 1 mỗi lần submit Google Play

### Checklist
- [ ] Version đã bump đúng (semver)
- [ ] buildNumber / versionCode đã tăng
- [ ] Chạy `expo_build_preflight` skill
- [ ] Tất cả tests pass: `npm test`
- [ ] Không có `console.log` trong production code
- [ ] Environment variables đúng cho production
- [ ] Supabase URL trỏ đúng production project
- [ ] App icon và splash screen đúng
- [ ] `eas.json` profile production config đúng

---

## Phase 2: Build (EAS)

### OTA Update (code-only changes)
```bash
cd apps/habana

# Preview channel (testing trước)
eas update --branch preview --message "v1.2.0: mô tả ngắn"

# Production channel (sau khi test OK)
eas update --branch production --message "v1.2.0: mô tả ngắn"
```

### Native Build
```bash
cd apps/habana

# iOS
eas build --platform ios --profile production

# Android
eas build --platform android --profile production

# Cả hai
eas build --platform all --profile production
```

### Checklist
- [ ] Build thành công không lỗi
- [ ] Bundle size hợp lý (kiểm tra trên EAS dashboard)
- [ ] Không có warning nghiêm trọng trong build log

---

## Phase 3: Test on Device

### Checklist
- [ ] Cài build lên thiết bị thật (không chỉ simulator)
- [ ] Chạy `mobile_ux_review` skill
- [ ] **Functional testing:**
  - [ ] Login/Register hoạt động
  - [ ] Core features hoạt động đúng
  - [ ] Offline behavior đúng (hiện thông báo / cache data)
  - [ ] Push notifications nhận được (nếu có)
- [ ] **UX testing:**
  - [ ] Touch targets >= 44px
  - [ ] Text đọc được (font size, contrast)
  - [ ] Scroll mượt, không giật
  - [ ] Keyboard không che input
  - [ ] Safe area đúng (notch, home indicator)
- [ ] **Performance:**
  - [ ] App launch < 3 giây
  - [ ] Navigation không lag
  - [ ] Memory không leak (dùng lâu không crash)

---

## Phase 4: Privacy Audit

> Bắt buộc cho mọi release có thay đổi data handling.

### Checklist
- [ ] Chạy `privacy_scan` skill
- [ ] PII được encrypt trong Supabase (RLS active)
- [ ] Không gửi PII ra third-party services
- [ ] Consent screen hiển thị đúng cho user mới
- [ ] Data deletion flow hoạt động (PDPA compliance)
- [ ] Privacy Policy URL trong app.json còn valid
- [ ] Xem chi tiết: workflow `privacy-audit.md`

---

## Phase 5: Submit to Stores

### App Store (iOS)

```bash
# Submit build từ EAS
eas submit --platform ios --profile production
```

**Trên App Store Connect:**
1. Chọn build vừa submit
2. Điền/cập nhật:
   - [ ] What's New (release notes tiếng Việt + tiếng Anh)
   - [ ] Screenshots (nếu UI thay đổi đáng kể)
   - [ ] App description (nếu feature mới)
   - [ ] Privacy Nutrition Labels (nếu thu thập data mới)
3. Submit for Review
4. Thời gian review: thường 1-3 ngày

**Lưu ý App Review:**
- [ ] Demo account sẵn sàng (nếu cần login)
- [ ] Notes for reviewer giải thích tính năng mới
- [ ] Không vi phạm App Store Guidelines (đặc biệt mục trẻ em)

### Google Play (Android)

```bash
# Submit build từ EAS
eas submit --platform android --profile production
```

**Trên Google Play Console:**
1. Chọn build vừa submit
2. Điền/cập nhật:
   - [ ] Release notes (tiếng Việt + tiếng Anh)
   - [ ] Screenshots (nếu cần)
   - [ ] Data Safety section (nếu thay đổi data collection)
3. Rollout strategy:
   - [ ] Staged rollout 20% → 50% → 100% (recommended)
   - [ ] Hoặc full rollout (cho hotfix)
4. Thời gian review: thường vài giờ - 1 ngày

**Lưu ý Google Play:**
- [ ] Target API level đạt yêu cầu hiện tại
- [ ] Families Policy compliance (nếu target trẻ em)
- [ ] Data Safety form chính xác

---

## Phase 6: Post-release Monitor

### Ngay sau release (24h đầu)
- [ ] Kiểm tra crash reports (Sentry / EAS Insights)
- [ ] Kiểm tra error logs trên Supabase
- [ ] Monitor user feedback trên store reviews
- [ ] Verify OTA update được apply đúng (nếu OTA)

### Tuần đầu
- [ ] Crash rate < 1%
- [ ] Không có critical bug report
- [ ] Performance metrics ổn định
- [ ] User retention không giảm bất thường

### Nếu có critical bug
```bash
# Option 1: OTA hotfix (nếu chỉ là JS bug)
eas update --branch production --message "hotfix: mô tả bug"

# Option 2: Native hotfix (nếu cần native change)
# → Quay lại Phase 2, build mới, submit expedited review
```

---

## Quick Reference

| Hành động | Lệnh |
|-----------|-------|
| Build iOS | `eas build -p ios --profile production` |
| Build Android | `eas build -p android --profile production` |
| OTA update | `eas update --branch production -m "message"` |
| Submit iOS | `eas submit -p ios --profile production` |
| Submit Android | `eas submit -p android --profile production` |
| Xem build status | `eas build:list` |
| Xem update status | `eas update:list` |
