# Tuân thủ App Store (Apple & Google)

> Áp dụng: HaBaNa (React Native + Expo)

## Apple — Kids Category

- **Không quảng cáo nhắm mục tiêu** (targeted ads) — nếu có ads phải dùng Apple's SKAdNetwork, không tracking.
- **Không thu thập dữ liệu không cần thiết** — chỉ thu thập những gì app thực sự cần.
- **Không liên kết ra ngoài** mà không có **parental gate** (cổng xác nhận phụ huynh).
- **Privacy Nutrition Label** phải chính xác 100% — khai báo đúng mọi loại dữ liệu thu thập.
- **Privacy Policy** bắt buộc — phải có link trong App Store Connect và trong app.
- Không dùng third-party analytics SDK thu thập dữ liệu trẻ.

## Google Play — Families Policy

- Tuân thủ **Families Self-Certified Ads SDK Program** nếu có quảng cáo.
- **Không thu thập** Android Advertising ID từ trẻ em.
- Khai báo **Target audience** chính xác trong Google Play Console.
- App phải có **privacy policy** rõ ràng về cách xử lý dữ liệu trẻ.
- Nội dung phải phù hợp lứa tuổi.

## Quy tắc BẮT BUỘC khi code

### 1. Parental Gate

Mọi liên kết ra bên ngoài app (URL, deep link) phải có parental gate:

```typescript
// SAI — link trực tiếp
<TouchableOpacity onPress={() => Linking.openURL(url)}>

// ĐÚNG — qua parental gate
<TouchableOpacity onPress={() => showParentalGate(() => Linking.openURL(url))}>
```

### 2. Không tracking

```typescript
// CẤM dùng trong HaBaNa
import analytics from '@segment/analytics-react-native';
import { getAdvertisingId } from 'expo-tracking-transparency';

// ĐÚNG — chỉ dùng anonymous, aggregate metrics
// Hoặc không dùng analytics cho phần liên quan đến trẻ
```

### 3. Privacy Policy

- File `privacy-policy.md` hoặc hosted URL phải tồn tại.
- Cập nhật khi thêm tính năng thu thập dữ liệu mới.
- Phải mô tả rõ: dữ liệu nào được thu thập, mục đích, thời gian lưu trữ, cách xóa.

### 4. Trước khi submit App Store

- [ ] Privacy Nutrition Label đã cập nhật
- [ ] Privacy Policy link hoạt động
- [ ] Không có external links không qua parental gate
- [ ] Không có targeted ads SDK
- [ ] Age rating khai báo chính xác
