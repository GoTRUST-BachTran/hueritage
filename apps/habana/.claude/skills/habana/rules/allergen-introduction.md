---
title: 3-Day Allergen Introduction Protocol
impact: HIGH
impactDescription: Safety-critical — prevents missed allergic reactions
tags: allergy, food-introduction, safety, nutrition, tracking
---

## 3-Day Allergen Introduction Rule

Khi bé bắt đầu ăn dặm (thường từ 6 tháng), mỗi thực phẩm mới phải được giới thiệu theo quy trình 3 ngày.

### Protocol

```
Ngày 1: Cho bé thử lượng nhỏ thực phẩm mới (1-2 thìa cà phê)
         → Ghi nhận vào food_introductions table
         → Theo dõi phản ứng 2-4 giờ sau ăn

Ngày 2: Tăng lượng nếu ngày 1 không có phản ứng
         → Tiếp tục theo dõi

Ngày 3: Cho ăn bình thường
         → Đánh giá kết quả cuối ngày
         → Nếu OK → đánh dấu food là "safe"
         → Nếu có phản ứng → đánh dấu "reaction" + severity
```

### Data Model

```sql
-- food_introductions table
CREATE TABLE food_introductions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id UUID REFERENCES children(id),
  food_name TEXT NOT NULL,
  food_category TEXT,           -- fruit, vegetable, grain, protein, dairy, nut
  started_at TIMESTAMPTZ NOT NULL,
  day1_reaction TEXT,           -- none, mild, moderate, severe
  day2_reaction TEXT,
  day3_reaction TEXT,
  reaction_notes TEXT,
  status TEXT DEFAULT 'in_progress', -- in_progress, safe, reaction, paused
  created_at TIMESTAMPTZ DEFAULT now()
);

-- child_allergies table (confirmed allergies)
CREATE TABLE child_allergies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id UUID REFERENCES children(id),
  allergen TEXT NOT NULL,       -- egg, milk, peanut, tree_nut, wheat, soy, fish, shellfish
  severity TEXT,                -- mild, moderate, severe, anaphylaxis
  confirmed_at TIMESTAMPTZ,
  notes TEXT
);
```

### Reaction Monitoring

```typescript
const reactionSigns = {
  mild: [
    'Phát ban nhẹ quanh miệng',
    'Hắt hơi',
    'Chảy nước mũi',
    'Ngứa',
  ],
  moderate: [
    'Phát ban toàn thân',
    'Nôn',
    'Tiêu chảy',
    'Sưng môi/lưỡi',
    'Khó chịu, quấy khóc nhiều',
  ],
  severe: [
    'Khó thở',
    'Sưng mặt/cổ',
    'Tím tái',
    'Mất ý thức',
    '→ GỌI CẤP CỨU 115 NGAY',
  ],
};
```

### Top 8 Allergens (Theo FDA)

| Allergen | Vietnamese | Common Foods |
|----------|-----------|-------------|
| Milk | Sữa bò | Sữa, phô mai, bơ, sữa chua |
| Egg | Trứng | Trứng gà, bánh, mì |
| Peanut | Đậu phộng | Bơ đậu phộng, kẹo |
| Tree nut | Hạt cây | Hạnh nhân, óc chó, hạt điều |
| Wheat | Lúa mì | Bánh mì, mì ống, bánh quy |
| Soy | Đậu nành | Đậu hũ, nước tương, sữa đậu nành |
| Fish | Cá | Cá hồi, cá thu, nước mắm |
| Shellfish | Hải sản có vỏ | Tôm, cua, sò |

### UI Requirements

1. **Block new food** nếu đang trong giai đoạn 3 ngày của food khác
2. **Hiển thị countdown**: "Ngày 2/3 — Đang theo dõi: Trứng gà"
3. **Notification nhắc nhở**: Sáng mỗi ngày trong 3 ngày
4. **Quick reaction log**: Nút "Ghi nhận phản ứng" nổi bật trên home screen
5. **History view**: Danh sách tất cả thực phẩm đã thử + status

### Rules

1. **CHỈ 1 thực phẩm mới tại một thời điểm** — không giới thiệu 2+ cùng lúc
2. **3 ngày liên tiếp** — không bỏ ngày, không rút ngắn
3. **Bắt đầu từ 6 tháng** (hoặc theo chỉ định bác sĩ)
4. **Severe reaction = stop + emergency** — hiển thị cảnh báo + SĐT cấp cứu
5. **Confirmed allergy** phải tự động filter khỏi công thức nấu ăn (recipes)
