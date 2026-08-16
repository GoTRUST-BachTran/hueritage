---
title: Vietnamese Localization Formats
impact: MEDIUM
impactDescription: Consistent UX for Vietnamese users
tags: localization, vietnamese, date, number, phone, format
---

## Vietnamese Localization Rules

### Date & Time

```typescript
import { format, formatDistanceToNow } from 'date-fns';
import { vi } from 'date-fns/locale';

// Ngày tháng
format(date, 'dd/MM/yyyy');              // 17/03/2026
format(date, 'dd/MM/yyyy HH:mm');        // 17/03/2026 14:30
format(date, "EEEE, dd 'tháng' MM", { locale: vi });  // Thứ ba, 17 tháng 03
format(date, 'HH:mm');                   // 14:30 (24h format)

// Relative time
formatDistanceToNow(date, { locale: vi, addSuffix: true }); // "3 phút trước"
```

### Age Display

```typescript
function formatChildAge(dob: Date): string {
  const now = new Date();
  const days = differenceInDays(now, dob);
  const months = differenceInMonths(now, dob);
  const years = differenceInYears(now, dob);

  if (days < 30) return `${days} ngày tuổi`;
  if (months < 24) return `${months} tháng tuổi`;

  const remainingMonths = months - (years * 12);
  if (remainingMonths === 0) return `${years} tuổi`;
  return `${years} tuổi ${remainingMonths} tháng`;
}

// Examples:
// 15 ngày tuổi
// 8 tháng tuổi
// 2 tuổi 3 tháng
```

### Measurements

| Measurement | Format | Examples |
|-------------|--------|---------|
| Cân nặng | `X.X kg` | 7.5 kg, 12.3 kg |
| Chiều cao | `X.X cm` | 68.5 cm, 95.2 cm |
| Vòng đầu | `X.X cm` | 42.0 cm |
| Nhiệt độ | `X.X °C` | 37.2 °C |
| Lượng sữa | `X ml` | 120 ml, 180 ml |
| Thời gian bú | `X phút` | 15 phút |
| Thời gian ngủ | `Xh Xm` | 2h 30m |

```typescript
function formatWeight(kg: number): string {
  return `${kg.toFixed(1)} kg`;
}

function formatHeight(cm: number): string {
  return `${cm.toFixed(1)} cm`;
}

function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} phút`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}
```

### Phone Number

```typescript
// Vietnamese phone: +84 + 9/10 digits
// Display: +84 xxx xxx xxx or 0xxx xxx xxx
// Storage: always +84xxxxxxxxx (E.164 format)

function formatPhoneDisplay(phone: string): string {
  // +84901234567 → 090 123 4567
  const local = phone.replace('+84', '0');
  return `${local.slice(0, 3)} ${local.slice(3, 6)} ${local.slice(6)}`;
}
```

### Currency (for shopping list / Shopee)

```typescript
// Vietnamese Dong: no decimal, thousands separator = .
function formatVND(amount: number): string {
  return amount.toLocaleString('vi-VN') + 'đ';
}
// 150000 → "150.000đ"
// 1500000 → "1.500.000đ"
```

### Family Roles

```typescript
type FamilyRole = 'mẹ' | 'bố' | 'ông_nội' | 'bà_nội' | 'ông_ngoại' | 'bà_ngoại' | 'người_chăm_sóc';

const roleLabels: Record<FamilyRole, string> = {
  'mẹ': 'Mẹ',
  'bố': 'Bố',
  'ông_nội': 'Ông nội',
  'bà_nội': 'Bà nội',
  'ông_ngoại': 'Ông ngoại',
  'bà_ngoại': 'Bà ngoại',
  'người_chăm_sóc': 'Người chăm sóc',
};
```

### Time of Day Labels

```typescript
function getTimeOfDay(hour: number): string {
  if (hour < 5) return 'Đêm';
  if (hour < 11) return 'Sáng';
  if (hour < 13) return 'Trưa';
  if (hour < 17) return 'Chiều';
  if (hour < 21) return 'Tối';
  return 'Đêm';
}

// Greeting
function getGreeting(hour: number): string {
  if (hour < 12) return 'Chào buổi sáng';
  if (hour < 18) return 'Chào buổi chiều';
  return 'Chào buổi tối';
}
```

## Rules

1. **LUÔN dùng dd/MM/yyyy** — không bao giờ MM/dd/yyyy
2. **24h format** cho giờ — không dùng AM/PM
3. **Metric units** — kg, cm, °C, ml (KHÔNG dùng lb, inch, °F, oz)
4. **Tiếng Việt** cho mọi UI text — không mix English
5. **+84 format** cho phone storage — display có thể bỏ +84 thay bằng 0
6. **Số thập phân dùng dấu phẩy** trong hiển thị nếu cần (7,5 kg) nhưng **dấu chấm trong code** (7.5)
