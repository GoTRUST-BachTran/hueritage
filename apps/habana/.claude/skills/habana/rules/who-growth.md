---
title: WHO Growth Standards
impact: CRITICAL
impactDescription: Core feature — incorrect percentile = wrong medical advice
tags: growth, who, percentile, weight, height, head, bmi
---

## WHO Child Growth Standards

HaBaNa sử dụng **WHO Child Growth Standards** (2006) cho trẻ 0-5 tuổi. KHÔNG dùng CDC charts.

### Growth Indicators

| Indicator | Age Range | Data Points |
|-----------|-----------|-------------|
| Weight-for-age (WFA) | 0-36 months | weight_kg + age_months + gender |
| Length/Height-for-age (HFA) | 0-36 months | height_cm + age_months + gender |
| Weight-for-length/height (WFH) | 45-120 cm | weight_kg + height_cm + gender |
| Head circumference-for-age (HCA) | 0-36 months | head_cm + age_months + gender |
| BMI-for-age | 0-36 months | bmi + age_months + gender |

### Z-Score Interpretation

| Z-score | Percentile | Status |
|---------|-----------|--------|
| < -3 | < 0.1% | Suy dinh dưỡng nặng |
| -3 to -2 | 0.1-2.3% | Suy dinh dưỡng |
| -2 to -1 | 2.3-15.9% | Nguy cơ SDD |
| -1 to +1 | 15.9-84.1% | Bình thường |
| +1 to +2 | 84.1-97.7% | Nguy cơ thừa cân |
| +2 to +3 | 97.7-99.9% | Thừa cân |
| > +3 | > 99.9% | Béo phì |

### Alert Rules

```typescript
// Cảnh báo khi:
const alerts = {
  // 1. Z-score ngoài ngưỡng
  underweight: zscore < -2,         // Cân nặng thấp
  overweight: zscore > 2,           // Thừa cân
  stunted: heightZscore < -2,       // Thấp còi
  wasted: wfhZscore < -2,          // Gầy còm

  // 2. Tốc độ tăng trưởng bất thường
  rapidDecline: percentileDroppedBy(2, 'in_3_months'),  // Giảm > 2 bands
  noGrowth: weightGainInLastMonth < minExpectedGain,     // Không tăng cân

  // 3. Head circumference
  microcephaly: headZscore < -2,
  macrocephaly: headZscore > 2,
};
```

### Expected Weight Gain by Age

| Tuổi (tháng) | Tăng cân kỳ vọng (g/tuần) |
|---------------|---------------------------|
| 0-3 | 150-200 |
| 3-6 | 100-150 |
| 6-9 | 70-100 |
| 9-12 | 60-80 |
| 12-24 | 40-60 |
| 24-36 | 30-50 |

### Implementation Notes

1. **Gender-specific**: Bảng chuẩn khác nhau cho nam/nữ
2. **Age in days**: Tính tuổi bằng NGÀY (không tháng) để chính xác percentile
3. **Measurement precision**: Cân nặng ±0.01kg, chiều cao ±0.1cm
4. **LMS method**: Dùng L (power), M (median), S (coefficient of variation) để tính Z-score
5. **WHO data tables**: Lưu trong seed data hoặc tính toán bằng LMS formula

### Z-Score Formula

```
Z = ((value/M)^L - 1) / (L × S)    khi L ≠ 0
Z = ln(value/M) / S                  khi L = 0
```
