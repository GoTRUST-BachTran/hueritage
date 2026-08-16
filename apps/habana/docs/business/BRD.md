# BRD — HaBaNa BabyCare

> Cập nhật: 2026-03-16
> Phiên bản: 1.1
> Trạng thái: Draft

---

## 1. Tổng quan sản phẩm

| Thuộc tính | Chi tiết |
|------------|----------|
| Tên sản phẩm | **HaBaNa - BabyCare** |
| Mô tả | Ứng dụng chăm sóc toàn diện cho bé 0-36 tháng tuổi |
| Đối tượng | Phụ huynh Việt Nam (Bố, Mẹ, Ông, Bà) |
| Ngôn ngữ | Tiếng Việt |
| Platform | Mobile App (React Native + Expo) |
| Backend | Supabase (serverless) |
| AI Engine | GLM-4.7 |
| Monetization | Miễn phí, affiliate Shopee |

### 1.1 Tầm nhìn

Giúp phụ huynh Việt Nam đồng hành cùng con trong 36 tháng đầu đời — theo dõi phát triển, học cách chăm sóc, nấu ăn, chơi và dạy bé — với sự hỗ trợ của AI và dữ liệu khoa học có nguồn.

### 1.2 Mục tiêu chính

1. **Theo dõi** — Ghi nhận chi tiết mọi hoạt động hàng ngày của bé (ngủ, ăn, tã, sức khỏe)
2. **Cá nhân hóa** — Nội dung phù hợp theo từng tháng tuổi + thể trạng riêng của bé
3. **Hướng dẫn** — Công thức nấu ăn, trò chơi, phương pháp dạy phù hợp từng giai đoạn
4. **Nhắc nhở** — Lịch tiêm chủng, vitamin, thuốc, mốc phát triển
5. **AI hỗ trợ** — Chatbot hỏi đáp, gợi ý thực đơn, phân tích insight

---

## 2. Đối tượng người dùng

### 2.1 User Personas

| Persona | Mô tả | Nhu cầu chính |
|---------|--------|---------------|
| **Mẹ bỉm** | 25-35 tuổi, chăm bé toàn thời gian hoặc đi làm | Tracking hàng ngày, công thức ăn dặm, gợi ý hoạt động |
| **Bố** | 25-38 tuổi, muốn tham gia chăm con | Xem tổng hợp, ghi log khi trông bé, nhận thông báo |
| **Ông/Bà** | 50-70 tuổi, trông cháu ban ngày | Ghi log đơn giản, xem hướng dẫn, nhận reminder |

### 2.2 Mô hình gia đình

```
Family Group
├── Owner (Bố hoặc Mẹ) → Toàn quyền
├── Co-parent (Bố/Mẹ còn lại) → Toàn quyền
├── Grandparent (Ông/Bà) → Toàn quyền (MVP không phân quyền riêng)
└── Children[]
    ├── Bé 1
    └── Bé 2 (hỗ trợ nhiều bé)
```

### 2.3 Phân quyền (MVP)

MVP: Tất cả thành viên trong gia đình có **quyền như nhau**. Phân quyền chi tiết (restrict Ông/Bà) sẽ triển khai ở version sau nếu cần.

---

## 3. Xác thực (Authentication)

| Thuộc tính | Chi tiết |
|------------|----------|
| Phương thức | **Số điện thoại + PIN 6 số** |
| Flow | Nhập SĐT → Nhận OTP → Xác minh → Tạo PIN 6 số |
| Session | JWT token, auto-refresh |
| Mời thành viên | Owner gửi link/QR → người được mời nhập SĐT + PIN |

### 3.1 Flow xác thực

```
Đăng ký:
1. Nhập số điện thoại
2. Nhận OTP qua SMS (Supabase Auth)
3. Xác minh OTP
4. Tạo PIN 6 số (dùng để mở app nhanh)
5. Nhập thông tin cá nhân (tên, vai trò: Bố/Mẹ/Ông/Bà)
6. → Chuyển sang Onboarding

Đăng nhập:
1. Nhập số điện thoại
2. Nhập PIN 6 số
3. → Vào app

Mở app (đã đăng nhập):
1. Nhập PIN 6 số (hoặc Face ID/Touch ID)
2. → Vào app
```

---

## 4. Onboarding

### 4.1 Thêm bé — Thông tin thu thập

**Bắt buộc:**

| Field | Kiểu | Ghi chú |
|-------|------|---------|
| Tên bé / Nickname | Text | Hiển thị trong app |
| Ngày sinh | Date | Tính tháng tuổi tự động |
| Giới tính | Enum | Nam / Nữ |

**Khuyến khích (có thể bỏ qua, nhập sau):**

| Field | Kiểu | Ghi chú |
|-------|------|---------|
| Cân nặng lúc sinh | Số (gram) | Phân loại nhẹ cân/bình thường/to |
| Chiều cao lúc sinh | Số (cm) | Baseline cho growth chart |
| Chu vi đầu lúc sinh | Số (cm) | WHO tracking |
| Hình thức sinh | Enum | Sinh thường / Sinh mổ |
| Tuổi thai | Số (tuần) | Đủ tháng (≥37 tuần) / Thiếu tháng (<37 tuần) |
| Hình thức nuôi | Enum | Bú mẹ / Bú bình / Kết hợp |
| Dị ứng đã biết | Multi-select + tự nhập | 8 nhóm dị ứng chính + tùy chỉnh |

### 4.2 Tuổi hiệu chỉnh (Corrected Age)

Với bé sinh thiếu tháng:
```
Tuổi hiệu chỉnh = Tuổi thực - (40 tuần - tuổi thai khi sinh)

Ví dụ: Bé sinh ở tuần 32, hiện 4 tháng tuổi thực
→ Tuổi hiệu chỉnh = 4 tháng - 2 tháng = 2 tháng
→ App gợi ý nội dung theo mốc 2 tháng (không phải 4 tháng)
```

App hiển thị **cả hai** tuổi, dùng tuổi hiệu chỉnh cho gợi ý nội dung đến khi bé 24 tháng tuổi thực.

### 4.3 Onboarding UI — Hình ảnh

Onboarding screens sử dụng **ảnh thật của bé trong gia đình** (dự án nội bộ).

Ảnh gốc được lưu tại: `apps/mobile/assets/onboarding/`

| Screen | Nội dung | Ảnh |
|--------|----------|-----|
| Welcome | "Chào mừng đến HaBaNa!" + giới thiệu app | Ảnh bé cười |
| Slide 1 | "Theo dõi sự phát triển của con" | Ảnh bé đang chơi |
| Slide 2 | "Dinh dưỡng & công thức phù hợp" | Ảnh bé đang ăn |
| Slide 3 | "Cùng con học và khám phá" | Ảnh bé đang khám phá |
| Get Started | "Bắt đầu nào!" → Đăng ký/Đăng nhập | Ảnh bé vui vẻ |

> **Lưu ý**: Ảnh do phụ huynh cung cấp, chỉ dùng nội bộ, không publish public.

---

## 5. Hệ thống Age Bracket

Trục xương sống của toàn bộ app — mọi nội dung đều gắn với age bracket.

### 5.1 Phân chia theo tháng

| Giai đoạn | Tháng | Chia nhỏ | Đặc điểm |
|-----------|-------|----------|-----------|
| Sơ sinh | 0-1 | Tuần 1, Tuần 2, Tuần 3-4 | Bú, ngủ, rốn, vàng da |
| Bé nhỏ | 1-3 | Mỗi tháng | Tummy time, nhận diện khuôn mặt |
| Bé 3-6 tháng | 3-6 | Mỗi tháng | Lẫy, cầm nắm, chuẩn bị ăn dặm |
| **Ăn dặm** | **6** | **Tuần 1-2, Tuần 3-4** | **Mốc quan trọng** — bắt đầu ăn dặm |
| Bé 7-12 tháng | 7-12 | Mỗi tháng | Bò, tập đứng, mở rộng thực phẩm |
| **Tập đi** | **12** | Mốc quan trọng | Bước đầu tiên, chuyển thức ăn thô |
| Bé 13-18 tháng | 13-18 | Mỗi tháng | Đi vững, từ đầu tiên, khám phá |
| Bé 19-24 tháng | 19-24 | Mỗi tháng | Chạy, câu 2 từ, tự lập |
| **Ngôn ngữ** | **24** | Mốc quan trọng | Ngôn ngữ bùng nổ, tập toilet |
| Bé 25-36 tháng | 25-36 | Mỗi tháng | Câu hoàn chỉnh, chơi nhóm, chuẩn bị mẫu giáo |

### 5.2 Cá nhân hóa theo thể trạng

Ngoài tháng tuổi, hệ thống điều chỉnh gợi ý dựa trên:

| Yếu tố | Ảnh hưởng |
|---------|-----------|
| Sinh mổ | Gợi ý bổ sung men vi sinh, lưu ý hệ tiêu hóa |
| Thiếu tháng | Dùng tuổi hiệu chỉnh, milestone linh hoạt hơn |
| Nhẹ cân (<2500g) | Gợi ý tăng cường dinh dưỡng, theo dõi sát hơn |
| Bú mẹ hoàn toàn | Bổ sung sắt từ tháng 4-6, vitamin D từ tuần 2 |
| Dị ứng | Auto-filter recipe, cảnh báo thực phẩm |
| WHO percentile hiện tại | Điều chỉnh khẩu phần gợi ý |

---

## 6. Module 1 — Theo dõi phát triển (Growth Tracker)

### 6.1 Metrics — Chỉ số tăng trưởng

| Chỉ số | Đơn vị | Tần suất nhập | Ghi chú |
|--------|--------|---------------|---------|
| Cân nặng | gram (g) | 1-2 lần/tuần (sơ sinh), 1 lần/tháng (lớn hơn) | Hiển thị kg khi >10kg |
| Chiều cao | cm | 1 lần/tháng | Đo nằm (<24 tháng), đo đứng (≥24 tháng) |
| Chu vi đầu | cm | 1 lần/tháng | Quan trọng 0-12 tháng |
| BMI | tự tính | Tự động từ cân nặng + chiều cao | Hiển thị nhưng không nhập |

### 6.2 Biểu đồ tăng trưởng WHO

- Hiển thị đường percentile: **3rd, 15th, 50th, 85th, 97th**
- Plot điểm dữ liệu của bé lên chart
- Tô màu vùng: xanh (bình thường), vàng (cần theo dõi), đỏ (cần khám)
- Charts riêng cho: cân nặng theo tuổi, chiều cao theo tuổi, chu vi đầu theo tuổi, cân nặng theo chiều cao
- Phân biệt chart **nam / nữ**
- Cảnh báo khi:
  - Bé dưới percentile 3 hoặc trên 97
  - Tốc độ tăng/giảm bất thường (cross 2 đường percentile trong 1 tháng)

### 6.3 Milestones — Mốc phát triển

Theo chuẩn **WHO + CDC**, chia 5 lĩnh vực:

| Lĩnh vực | Ví dụ mốc | Số mốc ước tính |
|-----------|-----------|-----------------|
| Vận động thô | Giữ đầu, lẫy, bò, đứng, đi | ~30 mốc |
| Vận động tinh | Cầm nắm, xếp khối, vẽ | ~25 mốc |
| Ngôn ngữ | Bập bẹ, từ đầu tiên, câu 2 từ | ~25 mốc |
| Nhận thức | Nhận mặt, chỉ tay, phân loại | ~25 mốc |
| Cảm xúc - Xã hội | Cười xã giao, chơi cùng, chia sẻ | ~20 mốc |

Mỗi milestone:
- Tên + mô tả
- Khoảng tuổi kỳ vọng (min - max tháng)
- Trạng thái: Chưa đạt / Đã đạt (+ ngày)
- Ghi chú của phụ huynh
- ⚠️ Red flag nếu quá muộn so với khoảng max

### 6.4 Lịch tiêm chủng (BYT Việt Nam)

**Tiêm chủng mở rộng (miễn phí):**

| Vaccine | Thời điểm | Mũi |
|---------|-----------|-----|
| BCG | Sơ sinh | 1 mũi |
| Viêm gan B | Sơ sinh, 2th, 3th, 4th | 4 mũi |
| Bại liệt (OPV + IPV) | 2th, 3th, 4th, 18th | 4 mũi |
| DPT-VGB-Hib (5 trong 1) | 2th, 3th, 4th | 3 mũi |
| Sởi | 9th, 18th | 2 mũi |
| Viêm não Nhật Bản | 12th, 13th, 24th | 3 mũi |
| DPT (nhắc lại) | 18th | 1 mũi |

**Tiêm chủng dịch vụ (khuyến nghị):**

| Vaccine | Thời điểm | Ghi chú |
|---------|-----------|---------|
| Rotavirus | 2th, 4th (hoặc 2th, 3th, 4th) | Tùy loại vaccine |
| Phế cầu (PCV13) | 2th, 4th, 12th | 3 mũi |
| Cúm | Từ 6th, hàng năm | 2 mũi đầu cách 1 tháng |
| Thủy đậu | 12th | 1 mũi, nhắc lại 4-6 tuổi |
| Viêm gan A | 12th, 18th | 2 mũi |
| Viêm màng não mô cầu | Từ 6th | Tùy loại |
| 6 trong 1 (Hexaxim/Infanrix) | Thay thế 5 trong 1 | Dịch vụ |

Mỗi vaccine record:
- Tên vaccine + loại (miễn phí / dịch vụ)
- Ngày tiêm dự kiến (tự tính từ ngày sinh)
- Trạng thái: **Sắp đến** / **Đã tiêm** / **Trễ hẹn** / **Bỏ qua**
- Ngày tiêm thực tế
- Số lô vaccine
- Nơi tiêm
- Phản ứng sau tiêm (sốt, sưng, quấy khóc...)
- **Reminder**: trước 3 ngày + ngày tiêm

### 6.5 Supplement Tracker (Vitamin, DHA, D3K2...)

**Danh sách gợi ý có sẵn:**

| Supplement | Từ khi nào | Liều lượng | Ghi chú |
|------------|-----------|------------|---------|
| Vitamin D3 | 2 tuần tuổi | 400 IU/ngày | Bắt buộc cho bé bú mẹ |
| Vitamin K2 | 2 tuần tuổi | 25-45 mcg/ngày | Hỗ trợ hấp thu D3 |
| DHA | Từ sơ sinh (hoặc 6th) | 100mg/ngày | Phát triển não |
| Sắt | 4-6 tháng | 1mg/kg/ngày | Bé bú mẹ hoàn toàn |
| Men vi sinh | Tùy nhu cầu | Theo sản phẩm | Đặc biệt sau kháng sinh, sinh mổ |
| Kẽm | 6 tháng | 2-3mg/ngày | Khi ăn dặm |
| Multi-vitamin | 12 tháng | Theo sản phẩm | Bổ sung tổng hợp |

Tính năng:
- **Danh sách preset** (bảng trên) — user bật/tắt từng loại
- **Tự thêm supplement** — nhập tên, liều, tần suất
- **Liều lượng theo cân nặng** — tự tính khi có data cân nặng mới
- **Reminder hàng ngày** — giờ uống tùy chỉnh (mặc định: sáng 8h, tối 20h)
- **Log uống**: Đã uống ✓ / Bỏ lỡ ✗ / Hoãn (giờ khác)
- **Thống kê**: % tuân thủ tuần/tháng

---

## 7. Module 2 — Dinh dưỡng & Nấu ăn (Nutrition)

### 7.1 Recipe Database

**Phân loại chính:**

| Tiêu chí | Giá trị |
|----------|---------|
| Tháng tuổi | 6-7, 7-8, 8-9, 9-10, 10-12, 12-18, 18-24, 24-36 |
| Phương pháp | Truyền thống (xay/nghiền), BLW (tự ăn), Kiểu Nhật |
| Bữa | Sáng, Trưa, Chiều, Phụ (snack) |
| Nhóm thực phẩm | Tinh bột, Đạm, Rau củ, Trái cây, Sữa/phô mai |
| Thời gian nấu | Nhanh (<15 phút), Vừa (15-30 phút), Lâu (>30 phút) |
| Độ khó | Dễ, Trung bình, Nâng cao |

Mỗi recipe bao gồm:
- Tên món + ảnh minh họa
- Tháng tuổi phù hợp (min-max)
- Nguyên liệu (tên, lượng, đơn vị)
- **Allergen flags**: Sữa, Trứng, Lạc, Đậu nành, Lúa mì, Hải sản, Cá, Hạt cây
- Bước thực hiện (có ảnh/video nếu có)
- Giá trị dinh dưỡng ước tính (calories, protein, chất béo, carb, sắt, canxi)
- Mẹo + biến thể
- Nguồn tham khảo
- Rating từ user (sau khi nấu)

### 7.2 AI Meal Plan Generator

```
Input:
├── Tháng tuổi bé
├── Thể trạng (cân nặng, percentile)
├── Dị ứng đã biết
├── Phương pháp ăn dặm (truyền thống/BLW/Nhật)
├── Thực phẩm đã thử thành công
└── Sở thích (food preference log)

Output:
├── Thực đơn 7 ngày
│   ├── Mỗi ngày: Sáng, Trưa, Chiều, Phụ (1-2 bữa)
│   ├── Link đến recipe chi tiết
│   └── Tổng dinh dưỡng/ngày
├── Đảm bảo đa dạng nhóm thực phẩm
├── Tránh allergen đã biết
└── Nút: Swap món / Regenerate / Lưu
```

### 7.3 Allergen Management — Giới thiệu thực phẩm mới

**3-Day Rule:**
- Mỗi lần giới thiệu thực phẩm mới: cho bé ăn 3 ngày liên tiếp
- Nếu không có phản ứng → Đánh dấu "an toàn"
- Nếu có phản ứng → Ghi nhận loại phản ứng, mức độ

```
Lịch giới thiệu gợi ý (từ tháng 6):
Tuần 1: Cháo gạo (tinh bột đầu tiên)
Tuần 2: Bí đỏ / Khoai lang
Tuần 3: Chuối / Bơ
Tuần 4: Thịt gà / Thịt lợn
...
→ AI tùy chỉnh theo phản ứng của bé
```

Allergen tracking:
- 8 nhóm dị ứng chính (Codex Alimentarius)
- Log phản ứng: loại (mẩn đỏ, tiêu chảy, nôn, sưng...), mức độ (nhẹ/vừa/nặng), thời gian xuất hiện
- Auto-filter recipe khi bé có allergen
- ⚠️ Cảnh báo khi recipe chứa allergen đã biết

### 7.4 Feeding Log — Nhật ký cho ăn

**Bú mẹ:**

| Field | Kiểu | Ghi chú |
|-------|------|---------|
| Thời gian bắt đầu | DateTime | |
| Bên | Enum | Trái / Phải / Cả hai |
| Thời lượng | Phút | Mỗi bên nếu cả hai |
| Ghi chú | Text | Bé bú tốt / lười bú / ngủ giữa chừng |

**Bú bình:**

| Field | Kiểu | Ghi chú |
|-------|------|---------|
| Thời gian | DateTime | |
| Lượng | ml | |
| Loại sữa | Enum + Text | Sữa mẹ vắt / Công thức (tên thương hiệu) |
| Nhiệt độ | Enum | Ấm / Nguội / Mát |
| Bé uống hết | Boolean | |
| Ghi chú | Text | |

**Ăn dặm (từ 6 tháng):**

| Field | Kiểu | Ghi chú |
|-------|------|---------|
| Thời gian | DateTime | |
| Bữa | Enum | Sáng / Trưa / Chiều / Phụ |
| Món ăn | Chọn từ recipe / Nhập tự do | Có thể chọn nhiều món |
| Lượng ăn | Enum | Không ăn / Ít / Vừa / Nhiều / Hết phần |
| Gram (tùy chọn) | Số | Cho ai muốn đo chính xác |
| Phản ứng | Enum | Thích / Bình thường / Không thích |
| Dị ứng | Boolean + mô tả | Nếu có phản ứng dị ứng |
| Ảnh | Image | Chụp bữa ăn (tùy chọn) |
| Ghi chú | Text | |

**Nước (từ khi ăn dặm):**

| Field | Kiểu | Ghi chú |
|-------|------|---------|
| Thời gian | DateTime | |
| Lượng | ml | |
| Loại | Enum | Nước lọc / Nước ép / Nước hầm |

### 7.5 Shopping List & Shopee Integration

- Tự tạo shopping list từ meal plan hoặc recipe
- Nhóm theo nguyên liệu (rau, thịt, gia vị...)
- Check/uncheck khi đã mua
- Nút **"Mua trên Shopee"** → Deep link sang Shopee app với từ khóa tìm kiếm
- Sử dụng **Shopee Affiliate Program API** (chính thức)
- Chỉ hiển thị sản phẩm: rating ≥ 4.5, shop verified
- Cache kết quả 24h

---

## 8. Module 3 — Hoạt động & Chơi (Activities)

### 8.1 Activity Library

Mỗi activity bao gồm:

| Field | Mô tả |
|-------|--------|
| Tên | Tên hoạt động |
| Tháng tuổi | Min-max tháng phù hợp |
| Lĩnh vực phát triển | Vận động thô / Vận động tinh / Giác quan / Ngôn ngữ / Nhận thức / Cảm xúc-Xã hội |
| Độ khó | Dễ / Vừa / Thử thách |
| Thời lượng | Phút khuyến nghị |
| Dụng cụ | Không cần / Đồ có sẵn / Cần mua |
| Danh sách dụng cụ | Nếu cần |
| Hướng dẫn | Bước thực hiện (text + ảnh) |
| Lợi ích | Kỹ năng bé phát triển |
| Mẹo | Tips cho phụ huynh |
| Nguồn | Citation |

### 8.2 Daily Activity Suggestion (AI)

```
Input:
├── Tháng tuổi bé
├── Milestones đã đạt / chưa đạt
├── Lịch sử hoạt động đã chơi
└── Thể trạng bé

Output:
├── 3-5 hoạt động gợi ý/ngày
├── Ưu tiên lĩnh vực chưa phát triển
├── Mix: 1-2 vận động + 1 giác quan + 1 ngôn ngữ/nhận thức
└── Đánh dấu "đã chơi" + ghi chú + rating
```

### 8.3 Đồ chơi gợi ý

- Gợi ý theo tháng tuổi
- 2 loại:
  - **DIY**: Tự làm từ đồ có sẵn (chai nhựa, giấy, vải...)
  - **Mua**: Đồ chơi thương mại → Nút "Mua trên Shopee" (Option A)
- Tag theo lĩnh vực phát triển

---

## 9. Module 4 — Học & Dạy (Learning)

### 9.1 Phương pháp giáo dục sớm

| Phương pháp | Nội dung | Tháng tuổi |
|-------------|----------|------------|
| **Montessori** | Nguyên tắc, ứng dụng tại nhà, DIY materials | 0-36 |
| **Glenn Doman** | Flashcard chữ/số/hình, lịch trình dạy | 3-36 |
| **Reggio Emilia** | Khám phá, sáng tạo, thiên nhiên | 12-36 |
| **Shichida** | Kích thích não phải, trực giác | 0-36 |

Mỗi phương pháp: giới thiệu ngắn + hướng dẫn ứng dụng theo tháng + so sánh.

### 9.2 Digital Flashcards

- **Thư viện có sẵn**: Động vật, Màu sắc, Hình dạng, Số, Chữ cái, Trái cây, Phương tiện...
- **Tự tạo**: Upload ảnh + nhập text + ghi âm phát âm
- **Chế độ trình chiếu**: Tự động lật, tốc độ tùy chỉnh (theo Glenn Doman)
- **Spaced repetition**: Ôn tập theo lịch khoa học
- Mỗi bộ flashcard: 10-30 thẻ, phân theo độ tuổi

### 9.3 Sách & Đọc

- Gợi ý sách theo tháng tuổi
- Hướng dẫn cách đọc sách hiệu quả cho bé ở từng giai đoạn
- Nút "Mua trên Shopee" → link sách

### 9.4 Phát triển ngôn ngữ

- Từ vựng kỳ vọng theo tháng (VD: 12th ~1-3 từ, 24th ~50+ từ)
- Cách kích thích ngôn ngữ phù hợp từng giai đoạn
- ⚠️ Red flags chậm nói: 12th chưa bập bẹ, 18th chưa có từ đầu tiên, 24th <50 từ

---

## 10. Module 5 — Sức khỏe & Chăm sóc (Health Care)

### 10.1 Sleep Tracker

**Log từng giấc:**

| Field | Kiểu | Ghi chú |
|-------|------|---------|
| Bắt đầu | DateTime | Có thể nhập retroactive |
| Kết thúc | DateTime | Hoặc timer đang chạy |
| Loại | Enum | Ngủ đêm / Ngủ ngày |
| Chất lượng | Enum | Ngon giấc / Bình thường / Khó ngủ / Quấy khóc |
| Nơi ngủ | Enum | Cũi / Giường / Nôi / Địu / Xe đẩy |
| Ghi chú | Text | |

**Thống kê & So sánh:**

| Tháng tuổi | Chuẩn giấc ngủ | Số giấc ngày |
|------------|----------------|-------------|
| 0-3 tháng | 14-17 giờ/ngày | 4-5 giấc |
| 4-11 tháng | 12-15 giờ/ngày | 2-3 giấc |
| 1-2 tuổi | 11-14 giờ/ngày | 1-2 giấc |
| 2-3 tuổi | 10-13 giờ/ngày | 0-1 giấc |

- Biểu đồ sleep pattern: timeline trong ngày (tuần/tháng)
- So sánh với chuẩn → cảnh báo nếu thiếu ngủ
- AI gợi ý cải thiện giấc ngủ dựa trên pattern

### 10.2 Diaper Log

| Field | Kiểu | Ghi chú |
|-------|------|---------|
| Thời gian | DateTime | |
| Loại | Enum | Ướt / Bẩn / Cả hai |
| Màu phân | Enum + Color chart | Vàng / Xanh / Nâu / Đen / Trắng / Đỏ |
| Kết cấu | Enum | Lỏng / Sệt / Cứng / Có hạt |
| Ghi chú | Text | |
| Ảnh (tùy chọn) | Image | Để hỏi ý kiến BS nếu bất thường |

Cảnh báo:
- < 6 tã ướt/ngày (sơ sinh) → nghi mất nước
- Phân trắng → cần khám gan mật ngay
- Phân có máu → cần khám
- Tiêu chảy > 3 lần liên tiếp

### 10.3 Health Tracker — Triệu chứng & Bệnh

**Ghi nhận triệu chứng:**

| Field | Kiểu |
|-------|------|
| Ngày giờ | DateTime |
| Triệu chứng | Multi-select: Sốt, Ho, Sổ mũi, Tiêu chảy, Nôn, Phát ban, Quấy khóc, Bỏ ăn, Khó thở... |
| Nhiệt độ | °C (nếu sốt) |
| Mức độ | Nhẹ / Vừa / Nặng |
| Ghi chú | Text |
| Ảnh | Image (phát ban, vết thương...) |

**AI Symptom Reference (THAM KHẢO):**
- Chọn triệu chứng → AI gợi ý nguyên nhân có thể + nguồn
- Phân loại: Theo dõi tại nhà / Nên đi khám / **Cấp cứu ngay**
- ⚠️ **DISCLAIMER rõ ràng**: "Thông tin tham khảo, KHÔNG thay thế chẩn đoán của bác sĩ"

### 10.4 Doctor Visit Log

| Field | Kiểu |
|-------|------|
| Ngày khám | Date |
| Bác sĩ | Text |
| Cơ sở y tế | Text |
| Lý do khám | Text |
| Chẩn đoán | Text |
| Đơn thuốc | Text + Ảnh chụp |
| Xét nghiệm | Text + Ảnh chụp |
| Hẹn tái khám | Date → Reminder |
| Ghi chú | Text |

### 10.5 Medicine Tracker

| Field | Kiểu |
|-------|------|
| Tên thuốc | Text |
| Liều lượng | Text (VD: 2.5ml) |
| Tần suất | Enum: 1 lần/ngày, 2 lần/ngày, 3 lần/ngày, khi cần |
| Giờ uống | Time[] |
| Ngày bắt đầu | Date |
| Ngày kết thúc | Date |
| Reminder | On/Off |
| Log | Đã uống ✓ / Bỏ lỡ ✗ |

### 10.6 Emergency Info (Offline-ready)

Thông tin sơ cứu cơ bản, luôn accessible offline:
- Số cấp cứu: **115** (Cấp cứu), **1900 599 913** (BS nhi 24/7)
- Sơ cứu sặc (Heimlich cho trẻ < 1 tuổi vs > 1 tuổi)
- Xử lý sốt cao co giật
- Xử lý bỏng
- Xử lý ngã / chấn thương đầu
- Dấu hiệu mất nước
- Khi nào cần đến viện ngay

---

## 11. Home Dashboard — Daily Checklist & Routine

### 11.1 Tổng quan

Daily Checklist là **màn hình chính** khi mở app — tổng hợp tất cả việc cần làm trong ngày cho bé, tự động sinh ra dựa trên profile + cài đặt.

```
┌─────────────────────────────────────────┐
│  Chào buổi sáng, Mẹ Hà!                │
│  Bé Hà — 7 tháng 12 ngày               │
│                                         │
│  ━━━ Việc cần làm hôm nay ━━━          │
│                                         │
│  BUỔI SÁNG (6:00 - 11:00)              │
│  ☐  07:00  Bú/Ăn sáng                 │
│  ☐  08:00  Uống Vitamin D3            │
│  ☐  08:00  Uống DHA                   │
│  ☐  09:00  Tummy time 15 phút         │
│  ☐  10:00  Đọc sách: "Con vật quanh em"│
│                                         │
│  BUỔI TRƯA (11:00 - 14:00)             │
│  ☐  11:30  Bữa trưa (ăn dặm)         │
│  ☐  12:00  Giấc ngủ trưa              │
│                                         │
│  BUỔI CHIỀU (14:00 - 18:00)            │
│  ☐  14:30  Bú/Ăn phụ chiều            │
│  ☐  15:00  Chơi: Xúc xắc giác quan   │
│  ☐  17:00  Bữa chiều (ăn dặm)        │
│                                         │
│  BUỔI TỐI (18:00 - 22:00)              │
│  ☐  18:30  Tắm bé                     │
│  ☐  19:00  Bú/Ăn tối                  │
│  ☐  19:30  Uống Men vi sinh           │
│  ☐  20:00  Massage + Đọc sách         │
│  ☐  20:30  Cho bé ngủ                 │
│                                         │
│  ━━━━━━━━ 0/15 hoàn thành ━━━━━━━━━━  │
│                                         │
│  📊 Tóm tắt hôm nay                    │
│  Ngủ: --    Ăn: --    Tã: --          │
│  Sữa: --   Vitamin: --                │
└─────────────────────────────────────────┘
```

### 11.2 Nguồn sinh checklist tự động

Checklist hàng ngày được **tự động tổng hợp** từ các module:

| Nguồn | Loại task | Ví dụ |
|-------|-----------|-------|
| **Supplement Tracker** | Uống vitamin/thuốc | "Uống Vitamin D3", "Uống DHA" |
| **Medicine Tracker** | Uống thuốc | "Uống thuốc ho (2.5ml)" |
| **Feeding routine** | Bữa ăn theo lịch | "Bữa sáng", "Bú chiều" |
| **Activity Suggestion** | Hoạt động AI gợi ý | "Tummy time 15 phút", "Xếp khối" |
| **Learning plan** | Bài học hôm nay | "Flashcard: Động vật", "Đọc sách" |
| **Custom task** | Phụ huynh tự thêm | "Tắm bé", "Massage", "Cắt móng tay" |
| **Vaccination** | Ngày tiêm chủng | "Tiêm mũi DPT lần 2 (hôm nay!)" |
| **Doctor visit** | Lịch khám/tái khám | "Tái khám BS Minh — BV Nhi Đồng" |

### 11.3 Loại task

**A. Task tự động (Auto-generated):**

Sinh mỗi ngày dựa trên cài đặt, không cần tạo lại:

| Task | Tần suất | Giờ mặc định | Tùy chỉnh |
|------|----------|-------------|-----------|
| Bữa ăn (bú/ăn dặm) | Theo cài đặt số bữa/ngày | 7:00, 11:30, 17:00 | Giờ, số bữa |
| Supplement | Hàng ngày (nếu bật) | 8:00, 20:00 | Giờ, bật/tắt |
| Thuốc | Theo đơn (nếu có) | Theo đơn | Giờ |
| Hoạt động AI | Hàng ngày (3-5 gợi ý) | Sáng, chiều | Số lượng |
| Learning | Hàng ngày (nếu bật) | Tùy | Loại, số lượng |

**B. Task định kỳ (Recurring — phụ huynh tự tạo):**

| Field | Kiểu | Ví dụ |
|-------|------|-------|
| Tên task | Text | "Tắm bé", "Massage chân", "Tập ngồi bô" |
| Giờ | Time | 18:30 |
| Lặp lại | Enum | Hàng ngày / Ngày cụ thể trong tuần / X ngày 1 lần |
| Reminder | Trước X phút | 15 phút trước |
| Ghi chú | Text | "Dùng dầu massage Johnson's" |
| Gắn với bé | Child ID | Nếu nhiều bé |

**C. Task 1 lần (One-time):**

| Field | Kiểu | Ví dụ |
|-------|------|-------|
| Tên task | Text | "Mua sữa Meiji", "Đặt lịch tiêm chủng" |
| Ngày | Date | 2026-03-20 |
| Giờ (tùy chọn) | Time | 10:00 |
| Reminder | Trước X phút | 30 phút trước |

### 11.4 Check task → Tự động ghi log

Khi phụ huynh check một task, app **tự động tạo log** tương ứng:

```
Check "Uống Vitamin D3"
  → Tạo SupplementLog { supplement: "D3", date: today, taken: true }
  → Không cần vào module Supplement riêng

Check "Bữa trưa (ăn dặm)"
  → Mở quick-log popup:
     ├── Món ăn (chọn nhanh từ meal plan hoặc nhập)
     ├── Lượng: Ít / Vừa / Nhiều / Hết
     ├── Phản ứng: 😋 / 😐 / 😣
     └── [Lưu]
  → Tạo FeedingLog tự động

Check "Tummy time 15 phút"
  → Tạo ActivityLog { activity: "tummy_time", duration: 15, date: today }

Check "Tắm bé"
  → Chỉ đánh dấu hoàn thành (không tạo log phức tạp)

Check "Cho bé ngủ"
  → Bắt đầu Sleep Timer (auto-tracking giấc ngủ)
```

### 11.5 Template Routine theo tháng tuổi

App gợi ý **routine mẫu** khi onboarding, phụ huynh tùy chỉnh:

**Bé 0-3 tháng:**
```
- Bú mẹ/bình: 8-12 lần/ngày (mỗi 2-3 giờ)
- Vitamin D3: 1 lần/sáng
- Tummy time: 2-3 lần × 3-5 phút
- Tắm: 1 lần/ngày hoặc cách ngày
- Massage: 1 lần/ngày
```

**Bé 6-8 tháng:**
```
- Bú mẹ/bình: 4-5 lần/ngày
- Ăn dặm: 2-3 bữa/ngày
- Vitamin D3 + DHA: sáng
- Men vi sinh: tối
- Hoạt động: 3-4 × 15-20 phút
- Tắm: 1 lần/ngày
- Đọc sách: 1-2 lần × 5-10 phút
```

**Bé 12-18 tháng:**
```
- Ăn chính: 3 bữa + 1-2 phụ
- Sữa: 400-500ml/ngày
- Vitamin tổng hợp: sáng
- Hoạt động ngoài trời: 1-2 giờ
- Đọc sách: 2-3 lần × 10 phút
- Flashcard: 1 session
- Tắm: 1 lần/ngày
```

### 11.6 Progress & Streaks

- **Progress bar hàng ngày**: X/Y tasks hoàn thành
- **Streak counter**: Số ngày liên tiếp hoàn thành ≥80% tasks
- **Weekly summary**: Tỉ lệ hoàn thành tuần, so sánh với tuần trước
- **Badges/Milestones**: "7 ngày liên tiếp!", "30 ngày không bỏ lỡ vitamin"

### 11.7 Multi-child Support

Nếu có nhiều bé:
- Switch giữa các bé bằng tab/avatar ở đầu màn hình
- Mỗi bé có checklist riêng
- View "Tất cả": gộp checklist tất cả bé (color-coded)

---

## 12. Module 6 — Cộng đồng (Community) — MVP Scope: Q&A

### 12.1 Q&A — Hỏi đáp

MVP chỉ triển khai **Q&A đơn giản**:

| Tính năng | Mô tả |
|-----------|--------|
| Đặt câu hỏi | User nhập câu hỏi + chọn tag (dinh dưỡng, giấc ngủ, phát triển...) |
| AI trả lời | GLM-4.7 draft câu trả lời + trích nguồn (hiển thị ngay) |
| User trả lời | Phụ huynh khác chia sẻ kinh nghiệm |
| Upvote | Bình chọn câu trả lời hữu ích |
| Bookmark | Lưu câu hỏi quan tâm |
| Tìm kiếm | Full-text search trong Q&A |
| Tag filter | Lọc theo chủ đề + tháng tuổi bé |

**Không có trong MVP:**
- Groups / nhóm riêng
- Blog / bài viết dài
- Chia sẻ ảnh bé
- Chat trực tiếp giữa users

### 12.2 Moderation (tối thiểu)

- AI auto-flag nội dung không phù hợp
- Report button cho user
- Không cho phép quảng cáo / bán hàng

---

## 13. AI Engine — GLM-4.7

### 13.1 Tổng quan vai trò AI

| Tính năng | Mô tả | Module |
|-----------|--------|--------|
| AI Chat | Hỏi đáp chăm sóc bé, context-aware | Xuyên suốt |
| Meal Plan Generator | Thực đơn 7 ngày cá nhân hóa | Nutrition |
| Activity Recommender | Gợi ý hoạt động theo milestone | Activities |
| Insight Generator | Phân tích dữ liệu bé, cảnh báo sớm | Growth |
| Symptom Reference | Gợi ý nguyên nhân triệu chứng | Health |
| Content Generator | Tạo bài viết, recipe, activity | Content Pipeline |
| Q&A Auto-answer | Draft câu trả lời cho community | Community |

### 13.2 AI Chat — Chi tiết

```
Context gửi kèm mỗi câu hỏi:
├── Profile bé (tuổi, giới tính, thể trạng, dị ứng)
├── Data gần nhất (cân nặng, chiều cao, milestones)
├── Lịch sử chat gần đây
└── Câu hỏi của user

Guardrails:
├── Không chẩn đoán bệnh
├── Không kê đơn thuốc
├── Khuyến nghị đi khám khi phù hợp
├── Luôn trích nguồn
├── Disclaimer y khoa tự động
└── Ngôn ngữ: Tiếng Việt, thân thiện, dễ hiểu
```

### 13.3 Insight Generator

Chạy **hàng tuần** (Vercel Cron / Supabase pg_cron):

```
Weekly Insight:
├── Tổng hợp tuần: giấc ngủ, ăn uống, tã
├── So sánh với tuần trước
├── So sánh với chuẩn theo tuổi
├── Milestones mới đạt được
├── Cảnh báo (nếu có): ngủ ít, ăn kém, bất thường
└── Gợi ý: "Tuần này nên tập trung vào..."

Monthly Insight:
├── Growth chart update
├── Phân tích xu hướng tăng trưởng
├── Tiến độ milestones
├── Lịch tiêm chủng sắp tới
└── Gợi ý hoạt động/dinh dưỡng tháng tới
```

### 13.4 Giới hạn

- MVP: **Không giới hạn** số lượng chat
- Monitor usage để tối ưu cost khi scale
- GLM-4.7 API call qua Supabase Edge Function (proxy)

---

## 14. Notification System

### 14.1 Kênh

| Kênh | Mô tả |
|------|--------|
| **Push Notification** | Expo Notifications → APNs (iOS) |
| **In-app Notification** | Badge + bell icon + notification center |

### 14.2 Loại thông báo

| Loại | Trigger | Ví dụ |
|------|---------|-------|
| Tiêm chủng | 3 ngày trước + ngày tiêm | "Bé Hà cần tiêm mũi DPT lần 2 vào 20/03" |
| Supplement | Hàng ngày theo giờ cài | "Đã đến giờ uống Vitamin D3 cho bé" |
| Thuốc | Theo lịch uống | "Giờ uống thuốc ho cho bé Hà" |
| Tái khám | 1 ngày trước | "Nhắc: Tái khám bé Hà ngày mai" |
| Milestone | Khi đến mốc kỳ vọng | "Bé 6 tháng rồi! Đã sẵn sàng ăn dặm?" |
| Weekly Insight | Mỗi Chủ nhật | "Tổng hợp tuần: Bé ngủ TB 13h/ngày, ăn 3 bữa..." |
| AI Suggestion | Hàng ngày sáng | "Hôm nay thử chơi: Xếp khối cho bé 9 tháng" |
| Daily Checklist | Hàng ngày sáng | "Bé Hà có 12 việc cần làm hôm nay!" |
| Streak reminder | Tối nếu chưa xong | "Còn 3 việc chưa hoàn thành — giữ streak 14 ngày!" |

### 14.3 Cài đặt

- Bật/tắt từng loại notification
- Chọn giờ nhận (Quiet hours)
- Mỗi thành viên gia đình tự cài riêng

---

## 15. Offline Mode

### 15.1 Chiến lược

| Dữ liệu | Offline Support | Sync |
|----------|----------------|------|
| Profile bé | Cached local | Sync khi online |
| Tracking logs (ngủ, ăn, tã) | **Full offline** — ghi vào WatermelonDB | Auto-sync |
| Daily Checklist | **Full offline** — cached + check locally | Auto-sync |
| Recipes | Cache top 50 + favorites | Sync khi online |
| Activities | Cache gợi ý tuần này | Sync khi online |
| Emergency Info | **Luôn offline** | Không cần sync |
| AI Chat | Không — cần internet | — |
| Growth Charts | Cache data + chart config | Sync data mới |

### 15.2 Conflict Resolution

```
Khi 2 thành viên cùng ghi log offline:
→ Mỗi log có unique ID (UUID) + timestamp
→ Khi sync: merge tất cả (không overwrite)
→ Nếu trùng (cùng thời gian, cùng loại): hiển thị cho user chọn

Khi sửa profile offline:
→ Last-Write-Wins (theo timestamp)
→ Hiển thị conflict nếu 2 người sửa cùng field
```

---

## 16. Đơn vị & Tiêu chuẩn

| Loại | Đơn vị | Ghi chú |
|------|--------|---------|
| Cân nặng | gram (g), hiển thị kg khi ≥10kg | Hệ mét VN |
| Chiều cao | cm | |
| Chu vi đầu | cm | |
| Nhiệt độ | °C | |
| Sữa | ml | |
| Thức ăn | gram (g) | |
| Thời gian | 24h format | Chuẩn VN |
| Ngày | dd/MM/yyyy | Chuẩn VN |

---

## 17. Content Pipeline — Quy trình tạo nội dung

### 17.1 Nguồn tham khảo uy tín

| Nguồn | Loại nội dung | Ngôn ngữ |
|-------|--------------|----------|
| WHO | Growth standards, milestones, dinh dưỡng | EN |
| BYT Việt Nam | Lịch tiêm chủng, hướng dẫn dinh dưỡng | VI |
| Viện Dinh dưỡng Quốc gia VN | Thực phẩm, khẩu phần | VI |
| CDC (Mỹ) | Developmental milestones | EN |
| AAP | Pediatric guidelines | EN |
| NHS Start4Life (UK) | Baby care, recipes | EN |
| PubMed / Google Scholar | Nghiên cứu peer-reviewed | EN |
| Sách: Montessori, Doman, Shichida | Phương pháp giáo dục | EN/VI |

### 17.2 Pipeline 4 bước

```
STEP 1: Research (GLM-4.7)
→ Thu thập, tổng hợp từ nguồn uy tín
→ Output: Knowledge Base (JSON + citations)

STEP 2: Generate (GLM-4.7)
→ Tạo content theo template
→ Mỗi content BẮT BUỘC có citations[]
→ Output: JSON files → packages/content/generated/

STEP 3: Review
→ Automated: schema validation, allergen check, age check
→ Manual: spot-check bởi team
→ Output: packages/content/approved/

STEP 4: Import
→ Script import → Supabase DB
→ Generate search index
→ Versioning: mỗi content có version + updated_at
```

### 17.3 Khối lượng nội dung mục tiêu

| Loại | Số lượng | Ưu tiên |
|------|----------|---------|
| Articles (bài viết) | 500+ | Phase 2 |
| Recipes (công thức) | 300+ | Phase 1 |
| Activities (hoạt động) | 200+ | Phase 1 |
| Flashcard sets | 50+ (1000+ thẻ) | Phase 2 |
| Milestones | ~150 mốc | Phase 0 (seed data) |
| Vaccines | ~30 loại | Phase 0 (seed data) |
| Supplements | ~10 loại | Phase 0 (seed data) |

---

## 18. Kiến trúc kỹ thuật

### 18.1 Stack

| Layer | Công nghệ |
|-------|-----------|
| Mobile App | React Native + Expo SDK 52+ |
| Navigation | Expo Router (file-based) |
| UI Framework | NativeWind (TailwindCSS) + shadcn/ui RN |
| State | Zustand |
| Offline DB | WatermelonDB |
| Backend | Supabase (Auth, PostgreSQL, Storage, Edge Functions, Realtime) |
| AI | GLM-4.7 API (qua Edge Function proxy) |
| E-commerce | Shopee Open Platform API |
| Push Notifications | Expo Notifications → APNs |
| Deploy App | Expo EAS Build → TestFlight |
| Deploy Backend | Supabase Cloud |
| CI/CD | GitHub Actions |
| Monorepo | Turborepo + pnpm |

### 18.2 Architecture Diagram

```
┌──────────────────────────────────────────────┐
│         MOBILE APP (Expo + React Native)      │
│  ├── Expo Router (navigation)                │
│  ├── NativeWind (styling)                    │
│  ├── WatermelonDB (offline-first)            │
│  ├── Expo Notifications (push)               │
│  └── Zustand (state management)              │
└───────────────────┬──────────────────────────┘
                    │ Supabase JS SDK
┌───────────────────▼──────────────────────────┐
│              SUPABASE                         │
│  ├── Auth (Phone + OTP + PIN)                │
│  ├── PostgreSQL + Row Level Security         │
│  ├── Storage (ảnh bé, flashcard, đơn thuốc) │
│  ├── Realtime (sync, notifications)          │
│  ├── Edge Functions (Deno)                   │
│  │   ├── ai-chat                             │
│  │   ├── ai-meal-plan                        │
│  │   ├── ai-insights                         │
│  │   ├── shopee-search                       │
│  │   ├── notify-scheduler                    │
│  │   └── content-import                      │
│  └── pg_cron (scheduled tasks)               │
└───────────────────┬──────────────────────────┘
                    │
┌───────────────────▼──────────────────────────┐
│           EXTERNAL SERVICES                   │
│  ├── GLM-4.7 API                             │
│  ├── Shopee Open Platform API                │
│  └── APNs (Apple Push Notification)          │
└──────────────────────────────────────────────┘
```

### 18.3 Repo Structure

```
habana/
├── apps/
│   └── mobile/                   # Expo app
│       ├── app/                  # Expo Router pages
│       ├── components/           # UI + module components
│       ├── lib/                  # Supabase, AI, Shopee clients
│       ├── hooks/                # Custom hooks
│       ├── stores/               # Zustand stores
│       ├── types/                # TypeScript types
│       └── assets/               # Images, fonts
│
├── packages/
│   ├── supabase/                 # Supabase config
│   │   ├── migrations/           # SQL migrations
│   │   ├── seed/                 # Seed data
│   │   └── functions/            # Edge Functions
│   └── content/                  # Content pipeline
│       ├── templates/            # AI prompt templates
│       ├── generated/            # AI output (review)
│       ├── approved/             # Reviewed content
│       └── scripts/              # Generate/validate/import
│
├── docs/
│   ├── business/                 # BRD, user flows
│   ├── architecture/             # Tech docs
│   └── content/                  # Content strategy
│
├── .github/workflows/            # CI/CD
├── CLAUDE.md
├── package.json
└── turbo.json
```

---

## 19. Timeline

| Phase | Tuần | Nội dung | Deliverable |
|-------|------|----------|-------------|
| **0 — Foundation** | 1-2 | Project setup, Supabase schema, Auth (Phone+PIN), Family/Child CRUD, Onboarding flow | App chạy được, đăng ký + thêm bé |
| **1 — Core Tracking** | 3-5 | Growth Tracker, Sleep Log, Feeding Log, Diaper Log, Supplement Tracker, WHO Charts | Tracking đầy đủ, biểu đồ tăng trưởng |
| **2 — Nutrition** | 6-8 | Recipe DB, Meal Plan AI, Allergen Management, Shopping List, Shopee link | Content pipeline chạy, 100+ recipes |
| **3 — Activities + Learning** | 9-10 | Activity Library, Daily Suggestion AI, Flashcards, Learning content | 100+ activities, 20+ flashcard sets |
| **4 — Health + AI** | 11-12 | Vaccination schedule, Medicine tracker, Emergency info, AI Chat, Insights | AI hoạt động đầy đủ |
| **5 — Community + Notifications** | 13-14 | Q&A forum, Push notifications, Reminder system | Community MVP, nhắc nhở đầy đủ |
| **6 — Offline + Polish** | 15-16 | Offline mode, Sync, Performance, UI polish, UAT | App sẵn sàng TestFlight |

**Content pipeline chạy song song từ tuần 1**, liên tục generate + review.

---

## 20. Metrics — Đo lường thành công

| Metric | Mục tiêu (3 tháng sau launch) |
|--------|-------------------------------|
| Số gia đình đăng ký | 50+ (nội bộ) |
| DAU (Daily Active Users) | 70% số đăng ký |
| Logs/ngày/bé | ≥ 5 (ngủ + ăn + tã) |
| Recipe views/tuần | ≥ 3 per user |
| AI chat sessions/tuần | ≥ 2 per user |
| Crash rate | < 1% |
| Offline sync success | > 99% |

---

## Phụ lục A — 8 nhóm dị ứng thực phẩm chính

1. Sữa (bò)
2. Trứng
3. Lạc (đậu phộng)
4. Đậu nành
5. Lúa mì (gluten)
6. Hải sản có vỏ (tôm, cua)
7. Cá
8. Hạt cây (hạnh nhân, óc chó, hạt điều...)

## Phụ lục B — Color chart phân trẻ sơ sinh

| Màu | Ý nghĩa | Hành động |
|-----|----------|-----------|
| Đen (phân su) | Bình thường 1-3 ngày đầu | Theo dõi |
| Xanh đậm → Vàng | Chuyển tiếp, bình thường | Theo dõi |
| Vàng mù tạt | Bình thường (bú mẹ) | OK |
| Vàng nhạt | Bình thường (bú bình) | OK |
| Xanh lá | Có thể do thực phẩm/virus | Theo dõi |
| **Trắng/xám** | **BẤT THƯỜNG — có thể tắc mật** | **Khám ngay** |
| **Đỏ/có máu** | **BẤT THƯỜNG** | **Khám ngay** |
| **Đen (sau giai đoạn sơ sinh)** | **BẤT THƯỜNG — có thể xuất huyết tiêu hóa** | **Khám ngay** |

---

> **Tài liệu này là phiên bản 1.0. Sẽ được cập nhật trong quá trình phát triển.**
