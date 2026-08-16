# Skill: Mobile UX Review

## Mục đích

Checklist review UX cho mobile app (HaBaNa — React Native + Expo). Đảm bảo app thân thiện với người dùng Việt Nam, đặc biệt là phụ huynh trẻ bận rộn sử dụng một tay.

## Khi nào chạy

- Sau khi implement UI mới
- Trước mỗi release
- Trong design review
- Khi nhận feedback UX từ tester

## Các bước thực hiện

### 1. Kiểm tra touch target tối thiểu 44pt

```bash
# Tìm components có kích thước nhỏ hơn 44pt
grep -rn "height:\s*[0-3][0-9]\b\|width:\s*[0-3][0-9]\b\|size:\s*[0-3][0-9]\b" \
  --include="*.tsx" --include="*.ts" \
  --exclude-dir=node_modules --exclude-dir=.expo \
  . | grep -i "button\|touch\|press\|tap\|icon.*button\|clickable"

# Tìm hitSlop usage (nên dùng cho icon buttons nhỏ)
grep -rn "hitSlop\|pressRetentionOffset" \
  --include="*.tsx" \
  --exclude-dir=node_modules \
  .
```

**Tiêu chuẩn Apple HIG:** Touch target tối thiểu 44x44 points. Nếu icon nhỏ hơn, dùng `hitSlop` để mở rộng vùng chạm.

**Review thủ công:**
- [ ] Tất cả buttons có chiều cao >= 44pt
- [ ] Icon buttons có `hitSlop` nếu icon < 44pt
- [ ] Khoảng cách giữa các touch targets >= 8pt (tránh chạm nhầm)

### 2. Kiểm tra Safe Area Insets

```bash
# Tìm usage của SafeAreaView / useSafeAreaInsets
grep -rn "SafeAreaView\|useSafeAreaInsets\|SafeAreaProvider\|safeArea\|edge.*top\|edge.*bottom" \
  --include="*.tsx" --include="*.ts" \
  --exclude-dir=node_modules --exclude-dir=.expo \
  .

# Tìm screens THIẾU safe area
grep -rL "SafeAreaView\|useSafeAreaInsets" \
  --include="*.tsx" \
  --exclude-dir=node_modules --exclude-dir=.expo --exclude-dir=components \
  app/ screens/ 2>/dev/null
```

**Review thủ công:**
- [ ] Tất cả screens wrap trong SafeAreaView hoặc dùng useSafeAreaInsets
- [ ] Content không bị notch/Dynamic Island che
- [ ] Bottom tabs không bị home indicator che
- [ ] Keyboard không che input fields (KeyboardAvoidingView)

### 3. Kiểm tra Loading / Error / Empty states

```bash
# Tìm loading states
grep -rn "isLoading\|loading\|skeleton\|spinner\|ActivityIndicator" \
  --include="*.tsx" \
  --exclude-dir=node_modules --exclude-dir=.expo \
  .

# Tìm error handling
grep -rn "isError\|error\|ErrorBoundary\|fallback\|retry\|tryAgain" \
  --include="*.tsx" \
  --exclude-dir=node_modules --exclude-dir=.expo \
  .

# Tìm empty states
grep -rn "empty\|no.*data\|no.*result\|emptyState\|EmptyList\|ListEmptyComponent" \
  --include="*.tsx" \
  --exclude-dir=node_modules --exclude-dir=.expo \
  -i .
```

**Mỗi screen/list PHẢI có 3 states:**

| State | Yêu cầu |
|-------|---------|
| **Loading** | Skeleton hoặc spinner, KHÔNG hiện blank screen |
| **Error** | Thông báo lỗi rõ ràng bằng tiếng Việt + nút "Thử lại" |
| **Empty** | Illustration + text hướng dẫn hành động tiếp theo |

### 4. Kiểm tra định dạng Việt Nam

```bash
# Tìm date formatting — PHẢI dùng dd/MM/yyyy (không phải MM/dd/yyyy)
grep -rn "format.*date\|dateFormat\|toLocaleDateString\|dayjs\|moment\|date-fns" \
  --include="*.ts" --include="*.tsx" \
  --exclude-dir=node_modules --exclude-dir=.expo \
  .

# Tìm currency formatting — PHẢI dùng dấu chấm phân cách nghìn, đ ở cuối
grep -rn "toLocaleString\|Intl.NumberFormat\|formatCurrency\|formatNumber\|formatMoney" \
  --include="*.ts" --include="*.tsx" \
  --exclude-dir=node_modules --exclude-dir=.expo \
  .
```

**Tiêu chuẩn định dạng Việt Nam:**

| Loại | Đúng | Sai |
|------|------|-----|
| Ngày | 19/03/2026 | 03/19/2026, 2026-03-19 |
| Giờ | 14:30 | 2:30 PM |
| Tiền | 1.500.000đ | 1,500,000 VND |
| Số điện thoại | 0912 345 678 | +84912345678 |
| Cân nặng bé | 3,5 kg | 3.5 kg |
| Chiều cao bé | 50 cm | 50cm |

### 5. Kiểm tra color contrast >= 4.5:1

**Review thủ công (dùng công cụ contrast checker):**

- [ ] Text chính (body) trên background: contrast >= 4.5:1
- [ ] Text lớn (heading >= 18pt): contrast >= 3:1
- [ ] Text trên colored buttons: contrast >= 4.5:1
- [ ] Placeholder text: contrast >= 3:1
- [ ] Disabled state vẫn đọc được (contrast >= 3:1)
- [ ] Error messages: màu đỏ đủ đậm trên background

```bash
# Tìm màu sắc sử dụng trong app
grep -rn "color:\|backgroundColor:\|bg-\|text-" \
  --include="*.tsx" --include="*.ts" \
  --exclude-dir=node_modules --exclude-dir=.expo \
  . | grep -oP "#[0-9a-fA-F]{3,8}\|rgb[a]?\([^)]+\)" | sort -u
```

**Công cụ kiểm tra:**
- WebAIM Contrast Checker: https://webaim.org/resources/contrastchecker/
- Figma plugin: Stark

### 6. Kiểm tra one-handed reachability

**Review thủ công trên thiết bị thật:**

- [ ] CTA chính (nút hành động quan trọng) nằm ở nửa dưới màn hình
- [ ] Navigation tabs ở bottom (không phải top)
- [ ] Không có hành động quan trọng ở góc trên bên trái (khó với tay phải)
- [ ] Pull-to-refresh cho list screens
- [ ] Swipe gestures cho common actions (xoá, archive)
- [ ] Bottom sheet thay vì modal cho selections

**Vùng dễ chạm (thumb zone):**
```
┌─────────────────┐
│   Khó chạm      │  ← Tránh đặt CTA ở đây
│                  │
│   Vừa chạm      │
│                  │
│   Dễ chạm       │  ← Đặt CTA chính ở đây
│ [  Tab  |  Bar ] │
└─────────────────┘
```

### 7. Kiểm tra Dark Mode support

```bash
# Tìm dark mode handling
grep -rn "useColorScheme\|colorScheme\|dark.*mode\|theme.*dark\|DarkTheme\|Appearance" \
  --include="*.tsx" --include="*.ts" \
  --exclude-dir=node_modules --exclude-dir=.expo \
  .

# Tìm hardcoded colors (nên dùng theme colors thay vì hardcode)
grep -rn "color:\s*['\"]#\|backgroundColor:\s*['\"]#\|color:\s*['\"]rgb\|color:\s*['\"]white\|color:\s*['\"]black" \
  --include="*.tsx" \
  --exclude-dir=node_modules --exclude-dir=.expo \
  .
```

**Review thủ công:**
- [ ] App hỗ trợ cả Light và Dark mode
- [ ] Tất cả text đọc được trên cả 2 themes
- [ ] Images/icons có variant cho dark mode hoặc dùng tint color
- [ ] Status bar style tự động đổi theo theme
- [ ] Không có "flash" trắng khi chuyển theme

### 8. Kiểm tra Accessibility

```bash
# Tìm accessibility labels
grep -rn "accessibilityLabel\|accessibilityHint\|accessibilityRole\|accessible=" \
  --include="*.tsx" \
  --exclude-dir=node_modules --exclude-dir=.expo \
  .

# Tìm images thiếu alt text
grep -rn "<Image\|<FastImage" \
  --include="*.tsx" \
  --exclude-dir=node_modules --exclude-dir=.expo \
  . | grep -v "accessibilityLabel"
```

**Review thủ công:**
- [ ] Tất cả interactive elements có accessibilityLabel (bằng tiếng Việt)
- [ ] Icons có accessibilityLabel mô tả chức năng
- [ ] Images có alt text phù hợp
- [ ] Form inputs có label liên kết

## Tiêu chí đạt

- [ ] Touch targets >= 44pt, khoảng cách >= 8pt
- [ ] Safe area insets xử lý đúng trên tất cả screens
- [ ] Mỗi screen có đủ Loading / Error / Empty states
- [ ] Định dạng ngày, tiền, số theo chuẩn Việt Nam
- [ ] Color contrast >= 4.5:1 cho text chính
- [ ] CTA chính nằm trong vùng thumb-friendly
- [ ] Dark mode hoạt động đúng, không có hardcoded colors
- [ ] Accessibility labels có mặt cho interactive elements
