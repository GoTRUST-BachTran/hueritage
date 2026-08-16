-- Lịch tiêm chủng mở rộng quốc gia Việt Nam (Bộ Y Tế)
-- Nguồn: Chương trình Tiêm chủng Mở rộng 2024
-- scheduled_month: tháng tuổi nên tiêm
-- dose_number: mũi thứ mấy

INSERT INTO vaccines (id, name, description, scheduled_month, dose_number, is_mandatory) VALUES
  -- Sơ sinh (0 tháng)
  (gen_random_uuid(), 'BCG', 'Phòng lao', 0, 1, true),
  (gen_random_uuid(), 'Viêm gan B', 'Viêm gan B — mũi sơ sinh (trong 24h đầu)', 0, 1, true),

  -- 2 tháng
  (gen_random_uuid(), 'DPT-VGB-Hib (ComBE Five)', 'Bạch hầu, Ho gà, Uốn ván, Viêm gan B, Hib — mũi 1', 2, 1, true),
  (gen_random_uuid(), 'OPV', 'Bại liệt uống — mũi 1', 2, 1, true),

  -- 3 tháng
  (gen_random_uuid(), 'DPT-VGB-Hib (ComBE Five)', 'Bạch hầu, Ho gà, Uốn ván, Viêm gan B, Hib — mũi 2', 3, 2, true),
  (gen_random_uuid(), 'OPV', 'Bại liệt uống — mũi 2', 3, 2, true),

  -- 4 tháng
  (gen_random_uuid(), 'DPT-VGB-Hib (ComBE Five)', 'Bạch hầu, Ho gà, Uốn ván, Viêm gan B, Hib — mũi 3', 4, 3, true),
  (gen_random_uuid(), 'OPV', 'Bại liệt uống — mũi 3', 4, 3, true),
  (gen_random_uuid(), 'IPV', 'Bại liệt tiêm — mũi 1', 4, 1, true),

  -- 5 tháng (dịch vụ)
  (gen_random_uuid(), 'Rota virus', 'Tiêu chảy do Rota — mũi 1 (2-3 liều tuỳ loại)', 2, 1, false),
  (gen_random_uuid(), 'Rota virus', 'Tiêu chảy do Rota — mũi 2', 4, 2, false),

  -- 6 tháng
  (gen_random_uuid(), 'Viêm gan B', 'Viêm gan B — mũi 4 (nếu chưa tiêm ComBE Five)', 6, 4, false),

  -- 9 tháng
  (gen_random_uuid(), 'Sởi', 'Sởi — mũi 1', 9, 1, true),

  -- 12 tháng
  (gen_random_uuid(), 'Viêm não Nhật Bản', 'VNNB — mũi 1', 12, 1, true),
  (gen_random_uuid(), 'Viêm não Nhật Bản', 'VNNB — mũi 2 (cách mũi 1 hai tuần)', 12, 2, true),

  -- 18 tháng
  (gen_random_uuid(), 'DPT', 'Bạch hầu, Ho gà, Uốn ván — mũi 4 (nhắc lại)', 18, 4, true),
  (gen_random_uuid(), 'Sởi - Rubella', 'Sởi Rubella — mũi 2', 18, 2, true),

  -- 24 tháng
  (gen_random_uuid(), 'Viêm não Nhật Bản', 'VNNB — mũi 3 (nhắc lại)', 24, 3, true),

  -- Dịch vụ phổ biến
  (gen_random_uuid(), 'Thuỷ đậu', 'Thuỷ đậu — mũi 1', 12, 1, false),
  (gen_random_uuid(), 'Thuỷ đậu', 'Thuỷ đậu — mũi 2', 48, 2, false),
  (gen_random_uuid(), 'Viêm gan A', 'Viêm gan A — mũi 1', 12, 1, false),
  (gen_random_uuid(), 'Viêm gan A', 'Viêm gan A — mũi 2 (sau 6-12 tháng)', 18, 2, false),
  (gen_random_uuid(), 'Cúm', 'Cúm mùa — hàng năm từ 6 tháng', 6, 1, false),
  (gen_random_uuid(), 'Phế cầu (PCV13)', 'Phế cầu — mũi 1', 2, 1, false),
  (gen_random_uuid(), 'Phế cầu (PCV13)', 'Phế cầu — mũi 2', 4, 2, false),
  (gen_random_uuid(), 'Phế cầu (PCV13)', 'Phế cầu — mũi 3 (nhắc lại)', 12, 3, false)
ON CONFLICT DO NOTHING;
