-- Vitamin & bổ sung cho trẻ sơ sinh đến 36 tháng
-- Nguồn: Hướng dẫn Bộ Y Tế VN + AAP (American Academy of Pediatrics)

INSERT INTO supplement_presets (id, name, description, frequency, unit, default_dose, age_from_months, age_to_months) VALUES
  -- Vitamin D
  (gen_random_uuid(), 'Vitamin D3', 'Phòng còi xương. AAP khuyến cáo 400 IU/ngày từ sơ sinh. Đặc biệt quan trọng cho trẻ bú mẹ hoàn toàn.', 'daily', 'IU', 400, 0, 36),

  -- Vitamin K
  (gen_random_uuid(), 'Vitamin K1', 'Phòng xuất huyết não. Mũi tiêm sau sinh + bổ sung uống 2mg/tuần trong 3 tháng đầu.', 'weekly', 'mg', 2, 0, 3),

  -- Sắt
  (gen_random_uuid(), 'Sắt (Fe)', 'Phòng thiếu máu thiếu sắt. Bổ sung 1mg/kg/ngày cho trẻ bú mẹ hoàn toàn từ 4 tháng. Trẻ ăn dặm cần theo dõi.', 'daily', 'mg', 7, 4, 24),

  -- Kẽm
  (gen_random_uuid(), 'Kẽm (Zn)', 'Hỗ trợ miễn dịch và tăng trưởng. 2-5mg/ngày cho trẻ dưới 6 tháng, 5mg/ngày cho 6-36 tháng.', 'daily', 'mg', 5, 0, 36),

  -- DHA
  (gen_random_uuid(), 'DHA (Omega-3)', 'Phát triển não bộ và thị giác. 100mg/ngày cho trẻ nhỏ. Sữa mẹ là nguồn tốt nhất.', 'daily', 'mg', 100, 0, 36),

  -- Vitamin A
  (gen_random_uuid(), 'Vitamin A liều cao', 'Chương trình bổ sung Vitamin A quốc gia. 100.000 IU cho 6-11 tháng, 200.000 IU cho 12-36 tháng. Uống 2 lần/năm (tháng 6 và 12).', 'biannual', 'IU', 100000, 6, 36),

  -- Probiotic
  (gen_random_uuid(), 'Probiotic (Lactobacillus)', 'Hỗ trợ hệ tiêu hoá, giảm rối loạn tiêu hoá, hỗ trợ sau kháng sinh.', 'daily', 'CFU', 1000000000, 0, 36),

  -- Canxi
  (gen_random_uuid(), 'Canxi', 'Phát triển xương. Nhu cầu: 200mg (0-6m), 260mg (7-12m), 700mg (1-3y). Bổ sung khi không đủ từ sữa.', 'daily', 'mg', 200, 0, 36)
ON CONFLICT DO NOTHING;
