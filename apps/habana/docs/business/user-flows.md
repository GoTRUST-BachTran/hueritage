# User Flows — HaBaNa BabyCare

> Cập nhật: 2026-03-16
> Quy ước: [Màn hình], (Hành động), {Điều kiện}, → chuyển tiếp

---

## 1. Auth + Onboarding

### 1.1 Đăng ký (Lần đầu)

```
[Splash Screen]
  │ Auto-check token
  │
  ├── {Có token hợp lệ} → [PIN Screen] → (Nhập PIN/FaceID) → [Home]
  │
  └── {Không có token} → [Welcome Slides]
        │
        [Slide 1] "Theo dõi sự phát triển của con"
        [Slide 2] "Dinh dưỡng & công thức phù hợp"
        [Slide 3] "Cùng con học và khám phá"
        │
        (Nhấn "Bắt đầu")
        │
        [Đăng ký / Đăng nhập]
        │
        ├── (Nhập số điện thoại)
        │
        [OTP Screen]
        │
        ├── (Nhập OTP 6 số từ SMS)
        │   ├── {Sai OTP} → Hiển thị lỗi, thử lại (max 3 lần)
        │   └── {Đúng} ↓
        │
        ├── {User mới} ↓
        │   │
        │   [Tạo PIN]
        │   ├── (Nhập PIN 6 số)
        │   ├── (Xác nhận PIN 6 số)
        │   │
        │   [Thông tin cá nhân]
        │   ├── Tên hiển thị (bắt buộc)
        │   ├── Vai trò: Mẹ / Bố / Ông / Bà (chọn)
        │   ├── Ảnh đại diện (tùy chọn)
        │   │
        │   (Tiếp tục) → [Tạo hoặc Tham gia gia đình]
        │
        └── {User đã có} → [PIN Screen] → [Home]
```

### 1.2 Tạo / Tham gia gia đình

```
[Tạo hoặc Tham gia gia đình]
│
├── (Tạo gia đình mới)
│   │
│   [Form tạo gia đình]
│   ├── Tên gia đình: "Gia đình Hà" (bắt buộc)
│   ├── (Lưu) → Tự động gán role = owner
│   │
│   → [Thêm bé đầu tiên]
│
└── (Nhập mã mời / Quét QR)
    │
    [Nhập mã 8 ký tự]
    ├── {Mã hợp lệ} → Tự động join family, gán role → [Home]
    └── {Mã sai} → Hiển thị lỗi, thử lại
```

### 1.3 Thêm bé (Onboarding)

```
[Thêm bé — Bước 1/3: Thông tin cơ bản]
├── Tên bé / Nickname (bắt buộc)
├── Ngày sinh (date picker, bắt buộc)
├── Giới tính: Nam / Nữ (bắt buộc)
├── Ảnh bé (tùy chọn, chụp hoặc chọn từ thư viện)
│
(Tiếp tục)
│
[Thêm bé — Bước 2/3: Thể trạng] (có nút "Bỏ qua")
├── Cân nặng lúc sinh (gram) — input số + slider
├── Chiều cao lúc sinh (cm)
├── Chu vi đầu (cm)
├── Hình thức sinh: Sinh thường / Sinh mổ
├── Tuổi thai (tuần) — hiển thị tag "Đủ tháng" nếu ≥37
├── Hình thức nuôi: Bú mẹ / Bú bình / Kết hợp
│
(Tiếp tục)
│
[Thêm bé — Bước 3/3: Dị ứng] (có nút "Bỏ qua")
├── 8 allergen chips: Sữa, Trứng, Lạc, Đậu nành, Lúa mì, Hải sản, Cá, Hạt cây
├── (Chọn/bỏ chọn từng loại)
├── Nút "+ Thêm dị ứng khác" → text input
│
(Hoàn tất)
│
[Chọn phương pháp ăn dặm] {chỉ hiện nếu bé ≥5 tháng}
├── Truyền thống (xay/nghiền)
├── BLW (tự ăn)
├── Kiểu Nhật
├── Chưa quyết định
│
→ [Gợi ý Routine mẫu]
  ├── Hiển thị routine template theo tháng tuổi bé
  ├── (Dùng routine này) → Tạo checklist tasks tự động
  ├── (Tùy chỉnh sau) → Bỏ qua
  │
  → [Home Dashboard] 🎉
```

### 1.4 Đăng nhập (Quay lại)

```
[Splash] → {Có token} → [PIN Screen]
│
├── (Nhập PIN 6 số)
│   ├── {Đúng} → [Home]
│   └── {Sai 3 lần} → Yêu cầu xác minh OTP lại
│
├── (Face ID / Touch ID) → {Match} → [Home]
│
└── (Quên PIN?) → [Nhập SĐT] → [OTP] → [Tạo PIN mới] → [Home]
```

### 1.5 Mời thành viên gia đình

```
[Settings] → [Gia đình] → [Mời thành viên]
│
├── Hiển thị mã mời 8 ký tự + QR code
├── (Chia sẻ qua Zalo/SMS/Copy)
│
└── [Danh sách thành viên]
    ├── Avatar + Tên + Vai trò
    └── (Xóa thành viên) → Xác nhận → Remove
```

---

## 2. Home Dashboard + Daily Checklist

### 2.1 Home Screen (Mở app hàng ngày)

```
[Home Dashboard]
│
├── Header
│   ├── "Chào buổi [sáng/chiều/tối], [Tên]!"
│   ├── Avatar bé + Tên + "[X] tháng [Y] ngày"
│   └── {Nhiều bé} → Tab switch: [Bé 1] [Bé 2] [Tất cả]
│
├── Daily Checklist (phần chính)
│   │
│   ├── Progress bar: "X/Y hoàn thành" + streak "🔥 14 ngày"
│   │
│   ├── BUỔI SÁNG (6:00 - 11:00)
│   │   ├── ☐ 07:00 Bú/Ăn sáng
│   │   ├── ☐ 08:00 Uống Vitamin D3
│   │   ├── ☐ 08:00 Uống DHA
│   │   ├── ☐ 09:00 Tummy time 15 phút
│   │   └── ☐ 10:00 Đọc sách
│   │
│   ├── BUỔI TRƯA (11:00 - 14:00)
│   │   ├── ☐ 11:30 Bữa trưa
│   │   └── ☐ 12:00 Giấc ngủ trưa
│   │
│   ├── BUỔI CHIỀU (14:00 - 18:00) ...
│   ├── BUỔI TỐI (18:00 - 22:00) ...
│   │
│   └── Nút [+ Thêm việc] → Tạo task mới
│
├── Tóm tắt hôm nay (cards ngang scroll)
│   ├── [Ngủ: 12h20] [Ăn: 3 bữa] [Sữa: 400ml] [Tã: 5]
│   └── Tap vào card → Đi đến module chi tiết
│
└── Bottom Navigation
    ├── 🏠 Home (active)
    ├── 📊 Tracker (Growth + Health)
    ├── 🍽️ Nutrition
    ├── 🎯 Discover (Activities + Learning)
    └── 💬 More (AI Chat, Community, Settings)
```

### 2.2 Check task → Quick Log

```
(Tap checkbox trên task)
│
├── {Task = Supplement (VD: "Uống D3")}
│   → ✅ Check ngay, tạo supplement_log(taken=true)
│   → Toast: "Đã ghi nhận uống Vitamin D3"
│
├── {Task = Medicine}
│   → ✅ Check ngay, tạo medicine_log(taken=true)
│   → Toast: "Đã ghi nhận uống thuốc"
│
├── {Task = Feeding (VD: "Bữa trưa")}
│   → [Quick Log Bottom Sheet]
│     ├── Chọn nhanh từ meal plan: "Cháo bí đỏ thịt gà"
│     │   hoặc nhập tự do
│     ├── Lượng: ○ Ít ○ Vừa ● Nhiều ○ Hết
│     ├── Phản ứng: 😋 😐 😣
│     ├── (Lưu) → Tạo feeding_log + check task
│     └── (Chi tiết hơn) → [Full Feeding Log Screen]
│
├── {Task = Activity (VD: "Tummy time")}
│   → ✅ Check ngay, tạo activity_log
│   → Optional: "Ghi chú?" → text input
│
├── {Task = Sleep (VD: "Cho bé ngủ")}
│   → Bắt đầu Sleep Timer → [Sleep Timer Widget]
│     ├── ⏱ đang chạy...
│     ├── (Bé thức) → Kết thúc timer, tạo sleep_log
│     └── Hoặc nhập thủ công start/end
│
├── {Task = Custom (VD: "Tắm bé")}
│   → ✅ Check ngay (không tạo log)
│
└── (Uncheck) → Hủy completion + xóa linked log
```

### 2.3 Thêm / Sửa task

```
[+ Thêm việc]
│
├── (Task định kỳ)
│   ├── Tên: "Massage chân bé"
│   ├── Giờ: 19:00
│   ├── Lặp: ○ Hàng ngày ● T2,T4,T6 ○ Cách X ngày
│   ├── Nhắc trước: 15 phút
│   └── (Lưu)
│
└── (Task 1 lần)
    ├── Tên: "Mua sữa Meiji"
    ├── Ngày: 20/03/2026
    ├── Giờ: 10:00 (tùy chọn)
    └── (Lưu)

(Long-press task) → [Action Sheet]
├── Sửa
├── Tạm tắt (is_active = false)
└── Xóa
```

---

## 3. Growth Tracker

### 3.1 Tab Tracker (Bottom nav)

```
[Tracker Screen]
│
├── Tabs: [Tăng trưởng] [Mốc phát triển] [Tiêm chủng] [Vitamin]
│
└── Tab active → nội dung tương ứng
```

### 3.2 Tăng trưởng — Nhập & Xem biểu đồ

```
[Tab: Tăng trưởng]
│
├── WHO Growth Chart (chiếm phần lớn màn hình)
│   ├── Tabs con: [Cân nặng] [Chiều cao] [Chu vi đầu] [BMI]
│   ├── Hiển thị đường percentile: 3, 15, 50, 85, 97
│   ├── Dots = data points của bé
│   ├── Vùng màu: xanh (OK), vàng (theo dõi), đỏ (cần khám)
│   └── Tap dot → popup chi tiết: "3.5kg — 15/01/2026"
│
├── Chỉ số hiện tại (cards)
│   ├── [Cân nặng: 7.2kg — P50] [Chiều cao: 68cm — P60]
│   └── [Chu vi đầu: 43cm — P45] [BMI: 15.6]
│
├── Nút [+ Nhập chỉ số mới]
│   │
│   [Form nhập chỉ số]
│   ├── Ngày (mặc định hôm nay)
│   ├── Cân nặng (g) — input số + recent value hint
│   ├── Chiều cao (cm)
│   ├── Chu vi đầu (cm)
│   ├── Ghi chú
│   └── (Lưu) → Update chart + kiểm tra cảnh báo
│       │
│       ├── {Percentile < 3 hoặc > 97}
│       │   → ⚠️ Alert: "Cân nặng bé dưới percentile 3. Nên trao đổi với bác sĩ."
│       │
│       └── {Bình thường} → Toast: "Đã lưu"
│
└── Lịch sử (list)
    ├── 16/03: 7200g | 68cm | 43cm
    ├── 01/03: 7000g | 67cm | 42.5cm
    └── (Tap) → Chi tiết + sửa/xóa
```

### 3.3 Mốc phát triển

```
[Tab: Mốc phát triển]
│
├── Filter: [Tất cả] [Vận động thô] [Vận động tinh] [Ngôn ngữ] [Nhận thức] [CX-XH]
│
├── Progress: "12/25 mốc đã đạt cho bé 7 tháng"
│
├── Section: "Nên đạt ở tháng 7" (milestones kỳ vọng)
│   ├── ☑ Ngồi không cần đỡ — Đạt 15/02
│   ├── ☐ Chuyền đồ từ tay này sang tay kia
│   ├── ☐ Bập bẹ "ba ba", "ma ma"
│   └── (Tap milestone)
│       │
│       [Chi tiết milestone]
│       ├── Tên: "Chuyền đồ từ tay này sang tay kia"
│       ├── Lĩnh vực: Vận động tinh
│       ├── Kỳ vọng: 6-9 tháng
│       ├── Mô tả: "Bé có thể cầm đồ vật..."
│       ├── Nguồn: CDC
│       │
│       ├── (Đánh dấu đã đạt)
│       │   ├── Chọn ngày đạt
│       │   ├── Ghi chú (tùy chọn)
│       │   └── (Lưu) → 🎉 Animation + update progress
│       │
│       └── (Chưa đạt — gợi ý hoạt động)
│           → Link đến Activities phù hợp
│
├── Section: "Sắp tới (tháng 8-9)"
│   └── Preview milestones tiếp theo
│
└── Section: "Đã đạt" (timeline)
    ├── Tháng 7: Ngồi vững ✓
    ├── Tháng 6: Lẫy ✓
    └── ...
```

### 3.4 Tiêm chủng

```
[Tab: Tiêm chủng]
│
├── Tabs: [Sắp tới] [Đã tiêm] [Tất cả]
│
├── Section: "Cần tiêm sớm" (overdue — đỏ)
│   └── ⚠️ DPT mũi 3 — Trễ 5 ngày (dự kiến 11/03)
│
├── Section: "Sắp tới" (vàng)
│   ├── 🔔 Phế cầu mũi 2 — 20/03 (còn 4 ngày)
│   └── Sởi mũi 1 — 15/06 (còn 3 tháng)
│
├── (Tap vaccine)
│   │
│   [Chi tiết vaccine]
│   ├── Tên: Phế cầu (PCV13) — Mũi 2
│   ├── Loại: Dịch vụ
│   ├── Ngày dự kiến: 20/03/2026
│   ├── Trạng thái: Sắp tới
│   │
│   ├── (Đánh dấu đã tiêm)
│   │   ├── Ngày tiêm thực tế
│   │   ├── Nơi tiêm
│   │   ├── Số lô vaccine
│   │   ├── Phản ứng sau tiêm (checklist: sốt, sưng, quấy khóc)
│   │   └── (Lưu)
│   │
│   ├── (Bỏ qua mũi này) → Lý do
│   └── (Nhắc tôi sau)
│
└── Section: "Đã tiêm" ✅
    ├── BCG — 01/09/2025 — BV Nhi Đồng
    └── ...
```

### 3.5 Vitamin & Supplement

```
[Tab: Vitamin]
│
├── Tóm tắt hôm nay
│   ├── ✅ Vitamin D3 — 08:05
│   ├── ✅ DHA — 08:05
│   ├── ⏳ Men vi sinh — chưa uống (20:00)
│   └── Tuân thủ tuần này: 92%
│
├── [Danh sách supplement đang dùng]
│   │
│   ├── (Tap supplement)
│   │   │
│   │   [Chi tiết: Vitamin D3]
│   │   ├── Liều: 400 IU/ngày
│   │   ├── Giờ nhắc: 08:00
│   │   ├── Bắt đầu: 15/09/2025
│   │   ├── Tuân thủ: 95% (30 ngày qua)
│   │   │
│   │   ├── Lịch sử (calendar view)
│   │   │   ├── ✅ = đã uống, ❌ = bỏ lỡ, — = chưa đến
│   │   │   └── Tap ngày → sửa trạng thái
│   │   │
│   │   ├── (Sửa) → Đổi liều, giờ nhắc
│   │   └── (Tạm ngưng) → is_active = false
│   │
│   └── Nút [+ Thêm supplement]
│       │
│       [Chọn từ danh sách preset]
│       ├── ○ Vitamin D3 (đang dùng)
│       ├── ● Sắt — khuyến nghị cho bé bú mẹ từ 4-6 tháng
│       ├── ○ Kẽm
│       └── [+ Tự nhập] → Form: tên, liều, tần suất, giờ nhắc
│
└── Biểu đồ tuân thủ (tuần / tháng)
```

---

## 4. Nutrition

### 4.1 Tab Nutrition (Bottom nav)

```
[Nutrition Screen]
│
├── Tabs: [Nhật ký ăn] [Công thức] [Thực đơn tuần] [Mua sắm]
│
└── Tab active → nội dung tương ứng
```

### 4.2 Nhật ký cho ăn

```
[Tab: Nhật ký ăn]
│
├── Timeline hôm nay (vertical)
│   ├── 07:15 🤱 Bú mẹ — Trái 15 phút, Phải 10 phút
│   ├── 08:00 🍼 Bú bình — 120ml sữa Meiji
│   ├── 11:30 🥣 Ăn dặm — Cháo bí đỏ — Nhiều 😋
│   ├── 14:00 🤱 Bú mẹ — Cả hai 20 phút
│   ├── 17:00 🥣 Ăn dặm — Cháo thịt gà rau ngót — Vừa 😐
│   └── 💧 Nước: 50ml (tổng ngày)
│
├── Tóm tắt ngày
│   ├── Bú: 4 lần | Sữa: 120ml | Ăn dặm: 2 bữa | Nước: 50ml
│   └── (Xem theo tuần/tháng) → Biểu đồ
│
├── FAB [+ Ghi nhận]
│   │
│   [Action Sheet — Loại]
│   ├── 🤱 Bú mẹ
│   ├── 🍼 Bú bình
│   ├── 🥣 Ăn dặm
│   └── 💧 Nước
│
│   ── {Chọn "Bú mẹ"} ──
│   │
│   [Form: Bú mẹ]
│   ├── Thời gian: [Bây giờ ▾] hoặc chọn giờ
│   ├── Bên: ○ Trái ● Phải ○ Cả hai
│   ├── Thời lượng: [15] phút (hoặc Timer ⏱)
│   ├── Ghi chú: ___
│   └── (Lưu)
│
│   ── {Chọn "Bú bình"} ──
│   │
│   [Form: Bú bình]
│   ├── Thời gian
│   ├── Lượng: [120] ml (slider + input)
│   ├── Loại: ○ Sữa mẹ vắt ● Công thức
│   ├── Thương hiệu: [Meiji ▾] (recent + tự nhập)
│   ├── Nhiệt độ: ○ Ấm ○ Nguội ○ Mát
│   ├── Uống hết: ☑
│   └── (Lưu)
│
│   ── {Chọn "Ăn dặm"} ──
│   │
│   [Form: Ăn dặm]
│   ├── Thời gian
│   ├── Bữa: ○ Sáng ● Trưa ○ Chiều ○ Phụ
│   ├── Món ăn:
│   │   ├── [Chọn từ meal plan hôm nay]: "Cháo bí đỏ thịt gà"
│   │   ├── [Tìm trong recipes]: search
│   │   └── [Nhập tự do]: ___
│   │   └── [+ Thêm món] (nhiều món/bữa)
│   ├── Lượng: ○ Không ăn ○ Ít ● Vừa ○ Nhiều ○ Hết
│   ├── Gram (tùy chọn): [__] g
│   ├── Phản ứng: 😋 Thích | 😐 Bình thường | 😣 Không thích
│   ├── Dị ứng: ☐ Có phản ứng dị ứng
│   │   └── {Checked} → Mô tả phản ứng: ___
│   ├── 📷 Chụp ảnh bữa ăn
│   ├── Ghi chú: ___
│   └── (Lưu)
│
└── Xem theo: [Ngày ▾] → Ngày / Tuần / Tháng
```

### 4.3 Công thức nấu ăn

```
[Tab: Công thức]
│
├── Tìm kiếm: 🔍 "cháo bí đỏ..."
│
├── Filter chips (horizontal scroll)
│   ├── [Tháng 7 ▾] [Truyền thống ▾] [Bữa trưa ▾] [Dễ ▾]
│   └── ⚠️ Auto-filter: ẩn recipes có allergen của bé
│
├── Section: "Gợi ý cho bé [tên] — [X] tháng"
│   ├── [Card] Cháo bí đỏ thịt gà — 20 phút — Dễ
│   ├── [Card] Súp khoai lang cá hồi — 30 phút — TB
│   └── [Card] Bơ nghiền chuối — 5 phút — Dễ
│
├── Section: "Phổ biến"
├── Section: "Mới nhất"
│
└── (Tap recipe card)
    │
    [Chi tiết Recipe]
    ├── Ảnh lớn
    ├── Tiêu đề + tags (BLW, 7-9 tháng, Dễ)
    ├── ⚠️ Allergen warning (nếu có): "Chứa: Trứng"
    ├── Thời gian: 20 phút | Calories: 150 kcal
    │
    ├── [Tab: Nguyên liệu]
    │   ├── • Bí đỏ — 100g
    │   ├── • Thịt gà — 30g
    │   ├── • Gạo — 20g
    │   └── 🛒 [Thêm vào danh sách mua sắm]
    │
    ├── [Tab: Cách làm]
    │   ├── Bước 1: Rửa sạch...
    │   ├── Bước 2: Luộc chín...
    │   └── Bước 3: Xay nhuyễn...
    │
    ├── [Tab: Dinh dưỡng]
    │   └── Calories | Protein | Chất béo | Carb | Sắt | Canxi
    │
    ├── Mẹo: "Có thể thay bí đỏ bằng khoai lang..."
    ├── Nguồn: Viện Dinh dưỡng Quốc gia
    │
    ├── (🛒 Mua trên Shopee)
    │   → Deep link Shopee app: search "bí đỏ baby food"
    │
    ├── (❤️ Yêu thích) → Lưu vào favorites
    └── (📋 Thêm vào meal plan)
```

### 4.4 Thực đơn tuần (AI Meal Plan)

```
[Tab: Thực đơn tuần]
│
├── {Chưa có meal plan tuần này}
│   │
│   [Tạo thực đơn — AI]
│   ├── Xác nhận: "Bé [tên], [X] tháng, phương pháp [Y]"
│   ├── Dị ứng: [Trứng] (auto-filled)
│   ├── Ưu tiên: ☐ Nhanh & đơn giản ☐ Đa dạng dinh dưỡng
│   │
│   ├── (Tạo thực đơn) → Loading... "AI đang lên thực đơn..."
│   │
│   [Kết quả — 7 ngày]
│   ├── T2: Sáng: Cháo gạo bí đỏ | Trưa: Súp khoai lang | Chiều: Chuối nghiền
│   ├── T3: ...
│   ├── ...
│   ├── CN: ...
│   │
│   ├── Tổng dinh dưỡng mỗi ngày (bar chart)
│   │
│   ├── (Swap món) → Tap món → Chọn món thay thế từ gợi ý
│   ├── (Tạo lại) → Regenerate toàn bộ
│   ├── (Lưu thực đơn) → Save
│   └── (🛒 Tạo danh sách mua sắm) → Auto-generate shopping list
│
└── {Đã có meal plan}
    ├── Hiển thị tuần hiện tại (swipe trái/phải đổi ngày)
    ├── Highlight hôm nay
    ├── Tap món → Xem recipe chi tiết
    └── Quick check: "Đã nấu" → link tới feeding log
```

### 4.5 Giới thiệu thực phẩm mới (3-Day Rule)

```
[Nutrition] → [Giới thiệu thực phẩm] (icon hoặc section riêng)
│
├── "Thực phẩm bé đã thử"
│   ├── ✅ Gạo — An toàn (3 ngày OK)
│   ├── ✅ Bí đỏ — An toàn
│   ├── 🔄 Thịt gà — Đang thử (ngày 2/3)
│   ├── ⚠️ Trứng — Dị ứng (phát ban nhẹ)
│   └── ⏳ Cá hồi — Chưa thử
│
├── (+ Bắt đầu thử thực phẩm mới)
│   ├── Tên: "Đậu hũ"
│   ├── Ngày bắt đầu: Hôm nay
│   └── → Tự động tạo reminder 3 ngày liên tiếp
│
├── (Tap "Thịt gà — Đang thử")
│   ├── Ngày 1: ✅ Không phản ứng
│   ├── Ngày 2: ✅ Không phản ứng (hôm nay)
│   ├── Ngày 3: ⏳ Ngày mai
│   │
│   ├── (Có phản ứng!)
│   │   ├── Loại: Phát ban / Tiêu chảy / Nôn / Sưng / Khác
│   │   ├── Mức độ: Nhẹ / Vừa / Nặng
│   │   ├── Ghi chú
│   │   └── (Lưu) → Đánh dấu dị ứng + thêm vào child_allergies
│   │
│   └── {Xong 3 ngày, không phản ứng}
│       → 🎉 "Thịt gà an toàn!" → status = safe
│
└── Gợi ý AI: "Bé 7 tháng nên thử tiếp: đậu hũ, phô mai..."
```

### 4.6 Mua sắm

```
[Tab: Mua sắm]
│
├── [Danh sách hiện tại]: "Tuần 16/03 — Bé Hà"
│   │
│   ├── 🥦 Rau củ
│   │   ├── ☐ Bí đỏ — 500g          [🛒 Shopee]
│   │   ├── ☑ Khoai lang — 300g
│   │   └── ☐ Rau ngót — 1 bó
│   │
│   ├── 🥩 Thịt
│   │   ├── ☐ Ức gà — 200g           [🛒 Shopee]
│   │   └── ☐ Cá hồi phi lê — 100g  [🛒 Shopee]
│   │
│   ├── 🍚 Khác
│   │   └── ☐ Gạo lứt baby — 200g   [🛒 Shopee]
│   │
│   ├── (+ Thêm item) → nhập tên + số lượng
│   │
│   └── (🛒 Shopee) → Deep link sang Shopee app
│       → Search: "cá hồi phi lê baby" → Affiliate link
│
└── Lịch sử danh sách
```

---

## 5. Activities + Learning (Tab Discover)

### 5.1 Discover Screen

```
[Discover Screen]
│
├── Tabs: [Hoạt động] [Học tập] [Bài viết]
```

### 5.2 Hoạt động

```
[Tab: Hoạt động]
│
├── "Gợi ý hôm nay cho bé [tên]" (AI-generated)
│   ├── [Card] 🏃 Tummy time nâng cao — 15 phút — Vận động thô
│   ├── [Card] 🎵 Hát và vỗ tay — 10 phút — Ngôn ngữ
│   ├── [Card] 🧊 Khám phá đá lạnh — 10 phút — Giác quan
│   └── (Xem tất cả gợi ý)
│
├── Filter: [Lĩnh vực ▾] [Độ khó ▾] [Dụng cụ ▾]
│
├── Thư viện hoạt động (grid/list)
│   └── (Tap activity card)
│       │
│       [Chi tiết Activity]
│       ├── Ảnh minh họa
│       ├── Tên + tags (Vận động thô, 6-9 tháng, Dễ)
│       ├── Thời lượng: 15 phút
│       ├── Dụng cụ: Không cần / Thảm mềm
│       │
│       ├── Hướng dẫn (steps)
│       │   ├── 1. Đặt bé nằm sấp trên thảm...
│       │   ├── 2. Đặt đồ chơi trước mặt...
│       │   └── 3. Khuyến khích bé với lên...
│       │
│       ├── Lợi ích: "Tăng cường cơ cổ, lưng, chuẩn bị cho bò"
│       ├── Mẹo: "Nếu bé khóc, thử nằm cùng bé..."
│       ├── Nguồn: Montessori 0-3
│       │
│       ├── (✅ Đã chơi hôm nay)
│       │   ├── Thời lượng thực tế: [15] phút
│       │   ├── Rating: ⭐⭐⭐⭐⭐
│       │   ├── Ghi chú: ___
│       │   └── (Lưu) → Tạo activity_log
│       │
│       ├── (🛒 Mua đồ chơi liên quan) → Shopee deep link
│       └── (❤️ Yêu thích)
│
└── [Đồ chơi gợi ý theo tháng] (horizontal scroll section)
    ├── DIY: Chai nhựa với gạo bên trong
    ├── Mua: Xúc xắc gỗ — [🛒 Shopee]
    └── ...
```

### 5.3 Học tập

```
[Tab: Học tập]
│
├── Section: Phương pháp giáo dục
│   ├── [Card] Montessori — "Ứng dụng cho bé 7 tháng"
│   ├── [Card] Glenn Doman — "Flashcard cho bé 3+ tháng"
│   └── (Tap) → Bài viết hướng dẫn phương pháp
│
├── Section: Flashcards
│   ├── [Set] 🐕 Động vật — 20 thẻ
│   ├── [Set] 🎨 Màu sắc — 12 thẻ
│   ├── [Set] 🍎 Trái cây — 15 thẻ
│   ├── [+ Tạo bộ mới]
│   │
│   └── (Tap flashcard set)
│       │
│       [Flashcard Viewer]
│       ├── Chế độ trình chiếu (auto/manual)
│       ├── ← [Mặt trước: ảnh con chó] →
│       │   (Tap) → Lật: "Con chó — Dog"
│       │   (Swipe) → Thẻ tiếp theo
│       │
│       ├── Tốc độ: Chậm / Vừa / Nhanh (Glenn Doman style)
│       ├── Phát âm: 🔊 (nếu có audio)
│       └── Tiến độ: 5/20 thẻ
│
├── Section: Sách cho bé
│   ├── Gợi ý theo tháng 7: "Peek-a-Boo", "Goodnight Moon"
│   ├── Cách đọc hiệu quả cho bé 7 tháng
│   └── [🛒 Mua sách trên Shopee]
│
└── Section: Ngôn ngữ
    ├── "Bé 7 tháng: kỳ vọng bập bẹ, hiểu giọng điệu"
    ├── Tips kích thích ngôn ngữ
    └── ⚠️ Red flags (link đến article)
```

### 5.4 Bài viết

```
[Tab: Bài viết]
│
├── Tìm kiếm: 🔍
├── Filter: [Tất cả ▾] [Dinh dưỡng] [Giấc ngủ] [Phát triển] [Bệnh] ...
│
├── "Dành cho bé [X] tháng" (personalized)
│   ├── [Article] "7 tháng tuổi: bé cần gì từ bạn?"
│   ├── [Article] "Ăn dặm tháng thứ 2: mở rộng thực phẩm"
│   └── ...
│
├── "Phổ biến"
├── "Mới nhất"
│
└── (Tap article)
    │
    [Article Reader]
    ├── Ảnh cover
    ├── Tiêu đề
    ├── Tags + Thời gian đọc: 5 phút
    ├── Nội dung (Markdown rendered)
    ├── Nguồn tham khảo (citations)
    ├── (❤️ Yêu thích) (📤 Chia sẻ)
    └── "Bài viết liên quan"
```

---

## 6. Health Care

### 6.1 Access từ Tracker

```
[Tracker Screen]
│
├── Tabs: ... [Giấc ngủ] [Tã] [Sức khỏe] [Khám bệnh] [Thuốc]
```

### 6.2 Giấc ngủ

```
[Tab: Giấc ngủ]
│
├── Hôm nay
│   ├── Timeline (bar chart ngang — 24h)
│   │   ██████░░░░░░░████░░░░██████████
│   │   22:00-6:30   9:00-11:00  13:00-14:30  20:30-...
│   │
│   ├── Tổng: 14h20 | Đêm: 8h30 | Ngày: 3 giấc (5h50)
│   ├── So sánh: Chuẩn 12-15h ✅
│   │
│   └── Giấc chi tiết
│       ├── 😴 22:00 - 06:30 (8h30) — Đêm — Ngon giấc — Cũi
│       ├── 😴 09:00 - 11:00 (2h00) — Ngày — Bình thường — Địu
│       └── 😴 13:00 - 14:30 (1h30) — Ngày — Khó ngủ — Giường
│
├── Nút [+ Ghi giấc ngủ] hoặc [⏱ Bắt đầu ngủ]
│   │
│   ├── {Timer mode}
│   │   [Sleep Timer đang chạy]
│   │   ├── ⏱ 01:23:45
│   │   ├── Bắt đầu: 13:00
│   │   ├── (🔔 Bé thức rồi!) → Dừng timer
│   │   │   ├── Loại: ○ Đêm ● Ngày
│   │   │   ├── Chất lượng: ○ Ngon ● BT ○ Khó ○ Quấy
│   │   │   ├── Nơi ngủ: ○ Cũi ○ Giường ● Địu ○ Xe
│   │   │   └── (Lưu)
│   │   └── (Hủy)
│   │
│   └── {Nhập thủ công}
│       ├── Bắt đầu: [giờ]
│       ├── Kết thúc: [giờ]
│       ├── Loại | Chất lượng | Nơi ngủ
│       └── (Lưu)
│
├── Xem theo: [Ngày] [Tuần] [Tháng]
│   └── Tuần: Biểu đồ cột so sánh tổng giấc ngủ mỗi ngày
│
└── AI Insight: "Bé ngủ trung bình 14h/ngày, đúng chuẩn. Giấc chiều hơi ngắn."
```

### 6.3 Tã

```
[Tab: Tã]
│
├── Hôm nay: 5 tã (3 ướt, 1 bẩn, 1 cả hai)
│
├── Danh sách
│   ├── 16:00 — Ướt + Bẩn — Vàng — Sệt
│   ├── 13:00 — Ướt
│   ├── 10:00 — Bẩn — Xanh — Lỏng ⚠️
│   └── ...
│
├── FAB [+ Ghi nhận tã]
│   │
│   [Form nhanh]
│   ├── Thời gian: [Bây giờ ▾]
│   ├── Loại: ○ Ướt ● Bẩn ○ Cả hai
│   ├── {Bẩn/Cả hai} →
│   │   ├── Màu: [Color chips] Vàng ● | Xanh | Nâu | Đen | Trắng⚠️ | Đỏ⚠️
│   │   ├── Kết cấu: ○ Lỏng ○ Sệt ● Cứng ○ Có hạt
│   │   └── 📷 Chụp ảnh (tùy chọn)
│   ├── Ghi chú: ___
│   └── (Lưu)
│       │
│       ├── {Màu trắng/đỏ} → ⚠️ CẢNH BÁO: "Phân màu [X] có thể bất thường. Nên đi khám."
│       └── {< 6 tã ướt/ngày khi sơ sinh} → ⚠️ "Có thể mất nước"
│
└── Biểu đồ tuần: Số tã/ngày + phân bố loại
```

### 6.4 Sức khỏe (Triệu chứng)

```
[Tab: Sức khỏe]
│
├── Lịch sử triệu chứng (timeline)
│   ├── 16/03 — Sốt 38.2°C, Ho — Nhẹ
│   ├── 10/03 — Phát ban — Nhẹ (sau ăn trứng)
│   └── ...
│
├── [+ Ghi nhận triệu chứng]
│   │
│   [Form triệu chứng]
│   ├── Thời gian
│   ├── Triệu chứng (multi-select chips):
│   │   [Sốt] [Ho] [Sổ mũi] [Tiêu chảy] [Nôn]
│   │   [Phát ban] [Quấy khóc] [Bỏ ăn] [Khó thở]
│   │   [+ Khác]
│   │
│   ├── {Sốt} → Nhiệt độ: [38.2] °C
│   ├── Mức độ: ○ Nhẹ ● Vừa ○ Nặng
│   ├── 📷 Ảnh (phát ban, vết thương)
│   ├── Ghi chú: ___
│   │
│   ├── (Lưu)
│   └── (🤖 Hỏi AI) → AI Symptom Reference
│       │
│       [AI Analysis]
│       ├── "Sốt 38.2°C + Ho ở bé 7 tháng"
│       ├── Nguyên nhân có thể: Cảm lạnh, Mọc răng
│       ├── Khuyến nghị: Theo dõi tại nhà
│       ├── Khi nào cần đi khám: Sốt >39°C, >3 ngày...
│       ├── Nguồn: AAP, BYT
│       └── ⚠️ "Thông tin THAM KHẢO, không thay thế bác sĩ"
│
└── 🆘 [Sơ cứu khẩn cấp] (luôn hiển thị, offline-ready)
    ├── Sặc: Cách xử lý theo tuổi
    ├── Sốt cao co giật
    ├── Bỏng
    ├── Ngã / Chấn thương đầu
    ├── Số cấp cứu: 115 | 1900 599 913
    └── (Gọi ngay) → Direct dial
```

### 6.5 Khám bệnh

```
[Tab: Khám bệnh]
│
├── Sắp tới
│   └── 🔔 Tái khám BS Minh — 25/03 (còn 9 ngày)
│
├── Lịch sử khám
│   ├── 10/03 — BS Minh — BV Nhi Đồng — Viêm hô hấp
│   └── ...
│
├── [+ Thêm lần khám]
│   │
│   [Form khám bệnh]
│   ├── Ngày: [10/03/2026]
│   ├── Bác sĩ: [BS Nguyễn Văn Minh]
│   ├── Cơ sở: [BV Nhi Đồng 1]
│   ├── Lý do: [Ho, sốt kéo dài 3 ngày]
│   ├── Chẩn đoán: [Viêm hô hấp trên]
│   ├── Đơn thuốc: [Amoxicillin 250mg...]
│   ├── 📷 Chụp đơn thuốc
│   ├── 📷 Chụp xét nghiệm
│   ├── Tái khám: [25/03/2026] → Auto-create reminder
│   ├── Ghi chú: ___
│   │
│   └── (Lưu)
│       │
│       ├── {Có đơn thuốc} → "Tạo lịch uống thuốc?"
│       │   → (Có) → Chuyển sang tạo Medicine
│       └── {Có tái khám} → Tạo reminder + checklist task
│
└── (Tap lần khám) → Chi tiết + sửa
```

### 6.6 Thuốc

```
[Tab: Thuốc]
│
├── Đang dùng
│   ├── 💊 Amoxicillin 250mg — 2.5ml × 3 lần/ngày — Còn 4 ngày
│   │   ├── Sáng 08:00: ✅
│   │   ├── Trưa 14:00: ⏳ (chưa đến giờ)
│   │   └── Tối 20:00: ⏳
│   └── 💊 Paracetamol — Khi cần (sốt >38.5°C)
│
├── [+ Thêm thuốc]
│   │
│   [Form thuốc]
│   ├── Tên: [Amoxicillin 250mg]
│   ├── Liều: [2.5ml]
│   ├── Tần suất: ○ 1 lần ● 2 lần ○ 3 lần ○ Khi cần
│   ├── Giờ uống: [08:00] [20:00]
│   ├── Từ ngày: [10/03] Đến ngày: [20/03]
│   ├── Nhắc nhở: ☑
│   ├── Từ lần khám: [10/03 — BS Minh] (link)
│   └── (Lưu) → Auto-create checklist tasks
│
└── Lịch sử đã dùng
    └── (Tap) → Lịch sử log uống + tuân thủ %
```

---

## 7. AI Chat + Community + Notifications

### 7.1 AI Chat

```
[More Tab] → [AI Chat]
│
├── Danh sách phiên chat
│   ├── "Bé 7 tháng bỏ ăn" — 16/03
│   ├── "Cách tập cho bé ngủ xuyên đêm" — 14/03
│   └── [+ Chat mới]
│
└── [Phiên chat]
    │
    ├── Context bar: "Đang hỏi về bé Hà — 7 tháng 12 ngày"
    │
    ├── User: "Bé hay nôn trớ sau khi ăn dặm, có bình thường không?"
    │
    ├── AI: "Nôn trớ sau ăn dặm ở bé 7 tháng khá phổ biến..."
    │   ├── Nguyên nhân: (1) Ăn quá nhanh (2) Thức ăn chưa phù hợp...
    │   ├── Gợi ý: Chia nhỏ phần ăn, ngồi thẳng 30 phút sau ăn...
    │   ├── ⚠️ Đi khám nếu: Nôn mọi bữa, sụt cân, có máu
    │   ├── 📚 Nguồn: AAP, WHO Guidelines
    │   └── ⚠️ Tham khảo, không thay thế bác sĩ
    │
    ├── User: "Gợi ý công thức ăn dặm dễ tiêu cho bé"
    │
    ├── AI: "Với bé 7 tháng hay nôn trớ, nên thử..."
    │   ├── Link: [Cháo bí đỏ loãng] → tap → recipe detail
    │   └── Link: [Khoai lang nghiền mịn] → tap → recipe detail
    │
    └── [Input] Nhập câu hỏi... [Gửi]
```

### 7.2 Community (Q&A)

```
[More Tab] → [Hỏi đáp]
│
├── Tabs: [Mới nhất] [Phổ biến] [Của tôi] [Đã lưu]
│
├── [Danh sách câu hỏi]
│   ├── [Q] "Bé 8 tháng chưa mọc răng, có đáng lo?" — 3 trả lời — 5 upvote
│   ├── [Q] "Công thức ăn dặm BLW cho bé 6 tháng?" — 7 trả lời — 12 upvote
│   └── ...
│
├── Filter: [Tất cả ▾] [Dinh dưỡng] [Giấc ngủ] [Phát triển] ...
│
├── FAB [+ Đặt câu hỏi]
│   │
│   [Form câu hỏi]
│   ├── Tiêu đề: ___
│   ├── Nội dung chi tiết: ___
│   ├── Tags: [Chọn từ danh sách]
│   ├── Tuổi bé: [Auto-fill: 7 tháng]
│   │
│   └── (Đăng)
│       → AI tự động draft câu trả lời (hiện ngay)
│       → Các user khác có thể trả lời thêm
│
└── (Tap câu hỏi)
    │
    [Chi tiết Q&A]
    ├── Câu hỏi + Tags + Tuổi bé
    │
    ├── [Trả lời AI] 🤖 (highlight)
    │   ├── Nội dung + citations
    │   └── [▲ Hữu ích] [▼]
    │
    ├── [Trả lời user 1]
    │   ├── Avatar + Tên + "Mẹ bé 10 tháng"
    │   ├── Nội dung
    │   └── [▲ 5] [▼]
    │
    ├── [Trả lời user 2] ...
    │
    ├── [Viết trả lời] → Text input → (Gửi)
    └── [🔖 Lưu câu hỏi]
```

### 7.3 Notifications

```
[Bell icon] → [Notification Center]
│
├── Hôm nay
│   ├── 🔔 08:00 "Đã đến giờ uống Vitamin D3 cho bé Hà"
│   │   → (Tap) → Quick action: "Đã uống" / "Bỏ qua"
│   ├── 🔔 07:00 "Bé Hà có 12 việc cần làm hôm nay!"
│   │   → (Tap) → Home Dashboard
│   └── 🔔 "Bé sắp 8 tháng! Xem những mốc phát triển mới"
│       → (Tap) → Milestones cho tháng 8
│
├── Hôm qua
│   ├── 🔔 "Tổng hợp tuần: Bé ngủ TB 14h, ăn 3 bữa, 45 tã..."
│   │   → (Tap) → Weekly Insight detail
│   └── 🔔 "Còn 3 ngày nữa là đến lịch tiêm Phế cầu mũi 2"
│
├── Cũ hơn ...
│
└── [⚙️ Cài đặt thông báo]
    ├── ☑ Tiêm chủng
    ├── ☑ Vitamin & Thuốc
    ├── ☑ Mốc phát triển
    ├── ☑ Tổng hợp tuần
    ├── ☑ Checklist sáng
    ├── ☑ Nhắc streak tối
    ├── ☑ Cộng đồng
    └── Quiet hours: 22:00 - 06:00
```

### 7.4 Settings

```
[More Tab] → [Settings]
│
├── [Hồ sơ cá nhân]
│   ├── Tên, Avatar, Vai trò
│   ├── Đổi PIN
│   └── Đăng xuất
│
├── [Gia đình]
│   ├── Tên gia đình
│   ├── Danh sách thành viên
│   ├── Mời thành viên mới
│   └── Xóa thành viên
│
├── [Quản lý bé]
│   ├── Bé 1: Sửa profile / Xóa
│   └── [+ Thêm bé]
│
├── [Thông báo]
│   └── (Cài đặt chi tiết — xem 7.3)
│
├── [Phương pháp ăn dặm]
│   └── Đổi: Truyền thống / BLW / Nhật
│
├── [Dữ liệu]
│   ├── Xuất dữ liệu (JSON/CSV)
│   └── Xóa tất cả dữ liệu
│
└── [Giới thiệu]
    ├── Phiên bản app
    ├── Chính sách bảo mật
    └── Liên hệ
```

---

## 8. Tổng hợp Navigation

```
Bottom Tabs (5 tabs):

[🏠 Home]          [📊 Tracker]       [🍽️ Nutrition]      [🎯 Discover]      [💬 More]
│                  │                   │                   │                   │
├── Dashboard      ├── Tăng trưởng    ├── Nhật ký ăn      ├── Hoạt động       ├── AI Chat
├── Checklist      ├── Mốc phát triển ├── Công thức       ├── Học tập         ├── Hỏi đáp
└── Tóm tắt ngày  ├── Tiêm chủng     ├── Thực đơn tuần   ├── Bài viết        ├── Thông báo
                   ├── Vitamin         ├── Thực phẩm mới   └── Sách + Ngôn ngữ └── Cài đặt
                   ├── Giấc ngủ       └── Mua sắm
                   ├── Tã
                   ├── Sức khỏe
                   ├── Khám bệnh
                   └── Thuốc
```

### Expo Router file structure:

```
app/
├── _layout.tsx                    # Root layout
├── index.tsx                      # Splash → redirect
│
├── (auth)/
│   ├── _layout.tsx
│   ├── welcome.tsx                # Welcome slides
│   ├── phone.tsx                  # Nhập SĐT
│   ├── otp.tsx                    # Nhập OTP
│   ├── pin-create.tsx             # Tạo PIN
│   ├── pin-login.tsx              # Nhập PIN đăng nhập
│   └── profile-setup.tsx          # Tên + vai trò
│
├── (onboarding)/
│   ├── _layout.tsx
│   ├── family.tsx                 # Tạo/Join gia đình
│   ├── add-child.tsx              # Thêm bé (3 bước)
│   └── routine-setup.tsx          # Chọn routine mẫu
│
├── (tabs)/
│   ├── _layout.tsx                # Bottom tab navigator
│   │
│   ├── home/
│   │   ├── index.tsx              # Dashboard + Checklist
│   │   └── add-task.tsx           # Thêm task
│   │
│   ├── tracker/
│   │   ├── _layout.tsx            # Top tabs
│   │   ├── growth.tsx             # Tăng trưởng + WHO chart
│   │   ├── milestones.tsx         # Mốc phát triển
│   │   ├── vaccination.tsx        # Tiêm chủng
│   │   ├── supplements.tsx        # Vitamin
│   │   ├── sleep.tsx              # Giấc ngủ
│   │   ├── diaper.tsx             # Tã
│   │   ├── health.tsx             # Triệu chứng
│   │   ├── doctor.tsx             # Khám bệnh
│   │   └── medicine.tsx           # Thuốc
│   │
│   ├── nutrition/
│   │   ├── _layout.tsx            # Top tabs
│   │   ├── feeding-log.tsx        # Nhật ký ăn
│   │   ├── recipes/
│   │   │   ├── index.tsx          # Danh sách recipes
│   │   │   └── [id].tsx           # Chi tiết recipe
│   │   ├── meal-plan.tsx          # Thực đơn tuần
│   │   ├── food-intro.tsx         # Giới thiệu thực phẩm
│   │   └── shopping.tsx           # Mua sắm
│   │
│   ├── discover/
│   │   ├── _layout.tsx            # Top tabs
│   │   ├── activities/
│   │   │   ├── index.tsx          # Thư viện hoạt động
│   │   │   └── [id].tsx           # Chi tiết activity
│   │   ├── learning.tsx           # Học tập + flashcards
│   │   └── articles/
│   │       ├── index.tsx          # Danh sách bài viết
│   │       └── [slug].tsx         # Đọc bài viết
│   │
│   └── more/
│       ├── index.tsx              # Menu
│       ├── ai-chat/
│       │   ├── index.tsx          # Danh sách phiên
│       │   └── [id].tsx           # Phiên chat
│       ├── community/
│       │   ├── index.tsx          # Q&A list
│       │   ├── [id].tsx           # Chi tiết Q&A
│       │   └── new.tsx            # Đặt câu hỏi
│       ├── notifications.tsx      # Notification center
│       └── settings/
│           ├── index.tsx          # Settings menu
│           ├── profile.tsx        # Hồ sơ cá nhân
│           ├── family.tsx         # Quản lý gia đình
│           └── children.tsx       # Quản lý bé
│
├── (modals)/
│   ├── quick-feed.tsx             # Quick log ăn dặm
│   ├── sleep-timer.tsx            # Timer giấc ngủ
│   ├── quick-diaper.tsx           # Quick log tã
│   └── milestone-detail.tsx       # Chi tiết milestone
│
└── flashcard-viewer.tsx           # Fullscreen flashcard
```
