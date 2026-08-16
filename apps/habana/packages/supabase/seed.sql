-- ============================================================
-- HaBaNa BabyCare — Seed Data
-- Vaccines (BYT Vietnam), Supplements, Milestones (WHO/CDC)
-- ============================================================

-- ============================================================
-- 1. VACCINES — Lịch tiêm chủng BYT Việt Nam
-- ============================================================

INSERT INTO vaccines (name, description, vaccine_type, dose_number, scheduled_month, notes, sort_order) VALUES
-- Sơ sinh
('BCG', 'Phòng lao', 'free', 1, 0, 'Tiêm trong 24h đầu sau sinh', 1),
('Viêm gan B (liều sơ sinh)', 'Phòng viêm gan B', 'free', 1, 0, 'Tiêm trong 24h đầu sau sinh', 2),

-- 2 tháng
('DPT-VGB-Hib (ComBE Five)', 'Bạch hầu - Ho gà - Uốn ván - Viêm gan B - Hib', 'free', 1, 2, 'Mũi 1/3, tiêm bắp đùi trái', 3),
('OPV (Bại liệt uống)', 'Phòng bại liệt', 'free', 1, 2, 'Mũi 1/3, nhỏ miệng', 4),

-- 3 tháng
('DPT-VGB-Hib (ComBE Five)', 'Bạch hầu - Ho gà - Uốn ván - Viêm gan B - Hib', 'free', 2, 3, 'Mũi 2/3, tiêm bắp đùi trái', 5),
('OPV (Bại liệt uống)', 'Phòng bại liệt', 'free', 2, 3, 'Mũi 2/3, nhỏ miệng', 6),

-- 4 tháng
('DPT-VGB-Hib (ComBE Five)', 'Bạch hầu - Ho gà - Uốn ván - Viêm gan B - Hib', 'free', 3, 4, 'Mũi 3/3, tiêm bắp đùi trái', 7),
('OPV (Bại liệt uống)', 'Phòng bại liệt', 'free', 3, 4, 'Mũi 3/3, nhỏ miệng', 8),
('IPV (Bại liệt tiêm)', 'Phòng bại liệt (tiêm)', 'free', 1, 4, 'Mũi 1, tiêm bắp đùi phải', 9),

-- 6 tháng
('Viêm gan B', 'Phòng viêm gan B', 'free', 2, 6, 'Mũi nhắc lại', 10),

-- 9 tháng
('Sởi', 'Phòng sởi', 'free', 1, 9, 'Mũi 1, tiêm dưới da', 11),

-- 12 tháng
('Viêm não Nhật Bản', 'Phòng viêm não Nhật Bản B', 'free', 1, 12, 'Mũi 1/3', 12),
('Sởi - Rubella (MR)', 'Phòng sởi - rubella', 'free', 1, 18, 'Mũi 1, tiêm dưới da', 13),

-- 18 tháng
('DPT', 'Bạch hầu - Ho gà - Uốn ván', 'free', 4, 18, 'Mũi nhắc 4', 14),

-- 24 tháng
('Viêm não Nhật Bản', 'Phòng viêm não Nhật Bản B', 'free', 2, 24, 'Mũi 2/3, cách mũi 1 ít nhất 1 năm', 15),

-- 36 tháng
('Viêm não Nhật Bản', 'Phòng viêm não Nhật Bản B', 'free', 3, 36, 'Mũi 3/3, cách mũi 2 ít nhất 1 năm', 16),

-- ======= VACCINE DỊCH VỤ (phổ biến) =======
('Rota (Rotarix)', 'Phòng tiêu chảy do Rotavirus', 'paid', 1, 2, 'Mũi 1/2, uống. Giá ~800k/liều', 17),
('Rota (Rotarix)', 'Phòng tiêu chảy do Rotavirus', 'paid', 2, 4, 'Mũi 2/2, uống', 18),
('Phế cầu (PCV13 - Prevenar)', 'Phòng viêm phổi, viêm màng não do phế cầu', 'paid', 1, 2, 'Mũi 1/3. Giá ~1.2tr/liều', 19),
('Phế cầu (PCV13 - Prevenar)', 'Phòng viêm phổi, viêm màng não do phế cầu', 'paid', 2, 4, 'Mũi 2/3', 20),
('Phế cầu (PCV13 - Prevenar)', 'Phòng viêm phổi, viêm màng não do phế cầu', 'paid', 3, 12, 'Mũi nhắc 3/3', 21),
('Cúm (Influenza)', 'Phòng cúm mùa', 'paid', 1, 6, 'Mũi 1, tiêm hàng năm. Giá ~350k/liều', 22),
('Cúm (Influenza)', 'Phòng cúm mùa', 'paid', 2, 7, 'Mũi 2 (cách mũi 1 ít nhất 4 tuần)', 23),
('Thuỷ đậu (Varicella)', 'Phòng thuỷ đậu', 'paid', 1, 12, 'Mũi 1. Giá ~850k/liều', 24),
('Viêm gan A', 'Phòng viêm gan A', 'paid', 1, 12, 'Mũi 1/2. Giá ~600k/liều', 25),
('Viêm gan A', 'Phòng viêm gan A', 'paid', 2, 18, 'Mũi 2/2', 26),
('6in1 (Hexaxim/Infanrix Hexa)', 'Bạch hầu-Ho gà-Uốn ván-Bại liệt-Hib-Viêm gan B', 'paid', 1, 2, 'Thay thế ComBE Five + OPV + IPV. Giá ~1tr/liều', 27),
('6in1 (Hexaxim/Infanrix Hexa)', 'Bạch hầu-Ho gà-Uốn ván-Bại liệt-Hib-Viêm gan B', 'paid', 2, 3, 'Mũi 2/3', 28),
('6in1 (Hexaxim/Infanrix Hexa)', 'Bạch hầu-Ho gà-Uốn ván-Bại liệt-Hib-Viêm gan B', 'paid', 3, 4, 'Mũi 3/3', 29),
('MMR (Priorix)', 'Sởi - Quai bị - Rubella', 'paid', 1, 12, 'Thay thế MR. Giá ~250k/liều', 30),
('MMR (Priorix)', 'Sởi - Quai bị - Rubella', 'paid', 2, 18, 'Mũi nhắc', 31),
('Viêm màng não mô cầu BC', 'Phòng viêm màng não do não mô cầu BC', 'paid', 1, 6, 'Mũi 1/2. Giá ~600k/liều', 32),
('Viêm màng não mô cầu BC', 'Phòng viêm màng não do não mô cầu BC', 'paid', 2, 8, 'Mũi 2/2', 33),
('Viêm màng não mô cầu ACYW', 'Phòng viêm màng não do não mô cầu ACYW', 'paid', 1, 24, 'Mũi 1. Giá ~500k/liều', 34);

-- ============================================================
-- 2. SUPPLEMENTS — Vitamin & bổ sung phổ biến cho bé
-- ============================================================

INSERT INTO supplements (name, description, default_dose, recommended_start_month, dose_by_weight, notes, sort_order, is_preset) VALUES
('Vitamin D3', 'Hỗ trợ hấp thu canxi, phòng còi xương', '400 IU/ngày', 0, false, 'Bổ sung ngay sau sinh. Tăng 600 IU/ngày sau 12 tháng nếu ít nắng. BYT khuyến nghị.', 1, true),
('Vitamin K2 (MK7)', 'Hỗ trợ vận chuyển canxi vào xương', '25-45 mcg/ngày', 0, false, 'Thường dùng kết hợp với D3. Dạng nhỏ giọt.', 2, true),
('DHA (Omega-3)', 'Hỗ trợ phát triển não bộ và thị giác', '100 mg/ngày', 0, false, 'Từ dầu cá hoặc dầu tảo. Tăng liều theo cân nặng.', 3, true),
('Sắt (Iron)', 'Phòng thiếu máu thiếu sắt', '1 mg/kg/ngày', 4, true, 'Bé sinh non bổ sung từ 2 tuần tuổi. Bé đủ tháng bú mẹ hoàn toàn từ 4 tháng.', 4, true),
('Kẽm (Zinc)', 'Hỗ trợ miễn dịch, tăng trưởng', '5 mg/ngày', 6, false, 'Bổ sung khi bé biếng ăn, hay ốm. Đợt 2-3 tháng.', 5, true),
('Vitamin A', 'Hỗ trợ thị giác, miễn dịch', '100.000 IU/6 tháng', 6, false, 'Chương trình quốc gia: uống 2 lần/năm tại trạm y tế. 6-11 tháng: 100.000 IU, 12-36 tháng: 200.000 IU.', 6, true),
('Probiotics', 'Lợi khuẩn đường ruột', 'Theo hướng dẫn SP', 0, false, 'Dùng khi rối loạn tiêu hoá, sau kháng sinh. Các chủng: L. reuteri, L. rhamnosus GG.', 7, true),
('Canxi', 'Bổ sung canxi cho xương', '200-300 mg/ngày', 12, false, 'Chỉ bổ sung khi thiếu (ít sữa, ít nắng). Kết hợp D3+K2 để hấp thu.', 8, true),
('Multi-vitamin', 'Tổng hợp vitamin & khoáng chất', 'Theo hướng dẫn SP', 12, false, 'Dạng siro hoặc kẹo dẻo. Bổ sung khi bé biếng ăn kéo dài.', 9, true),
('Lysine', 'Hỗ trợ ăn ngon, tăng hấp thu', 'Theo hướng dẫn SP', 6, false, 'Amino acid thiết yếu. Thường kết hợp với kẽm.', 10, true);

-- ============================================================
-- 3. MILESTONE DEFINITIONS — Mốc phát triển (WHO/CDC)
-- ============================================================

-- === 0-3 tháng ===
INSERT INTO milestone_definitions (name, description, dev_area, expected_month_min, expected_month_max, sort_order, source) VALUES
-- Vận động thô
('Ngẩng đầu khi nằm sấp', 'Bé có thể nhấc đầu lên khoảng 45 độ khi nằm sấp', 'gross_motor', 0, 3, 1, 'WHO/CDC'),
('Giữ đầu vững khi được bế dựng', 'Đầu bé không bị gập khi bế thẳng đứng', 'gross_motor', 2, 4, 2, 'CDC'),

-- Vận động tinh
('Nắm chặt đồ vật đặt vào tay', 'Phản xạ nắm — bé giữ chặt ngón tay hoặc đồ vật', 'fine_motor', 0, 2, 3, 'WHO'),
('Đưa tay lên miệng', 'Bé tìm thấy tay và đưa lên mút', 'fine_motor', 2, 4, 4, 'CDC'),

-- Ngôn ngữ
('Phát âm "ê, a, ô"', 'Bé bắt đầu phát ra nguyên âm đơn giản', 'language', 1, 3, 5, 'CDC'),
('Cười đáp lại', 'Bé cười khi có người nói chuyện', 'social_emotional', 1, 3, 6, 'WHO'),

-- Nhận thức
('Nhìn theo vật di chuyển', 'Bé theo dõi vật thể bằng mắt qua đường giữa', 'cognitive', 1, 3, 7, 'CDC'),
('Nhận ra khuôn mặt quen', 'Bé nhìn và phản ứng với mặt bố mẹ', 'cognitive', 1, 3, 8, 'WHO'),

-- === 4-6 tháng ===
('Lẫy (lật sấp-ngửa)', 'Bé tự lật từ nằm ngửa sang sấp hoặc ngược lại', 'gross_motor', 3, 6, 9, 'WHO'),
('Ngồi có hỗ trợ', 'Bé ngồi được khi có đỡ hoặc gối chặn', 'gross_motor', 4, 6, 10, 'CDC'),
('Với và cầm đồ vật', 'Bé chủ động vươn tay cầm đồ chơi', 'fine_motor', 3, 5, 11, 'CDC'),
('Chuyển đồ từ tay này sang tay kia', 'Bé biết chuyển đồ vật giữa 2 tay', 'fine_motor', 5, 7, 12, 'CDC'),
('Bập bẹ phụ âm (ba, ma, da)', 'Bé phát ra âm phụ âm + nguyên âm', 'language', 4, 6, 13, 'CDC'),
('Quay đầu khi nghe gọi tên', 'Bé phản ứng khi nghe tên mình', 'language', 5, 7, 14, 'CDC'),
('Tìm đồ bị che giấu một phần', 'Bé biết kéo khăn để lấy đồ chơi bị che', 'cognitive', 4, 7, 15, 'CDC'),
('Nhận biết người lạ', 'Bé e ngại hoặc khóc với người lạ', 'social_emotional', 5, 8, 16, 'CDC'),

-- === 7-9 tháng ===
('Ngồi vững không cần đỡ', 'Bé tự ngồi thẳng, giữ thăng bằng', 'gross_motor', 6, 9, 17, 'WHO'),
('Bò (trườn hoặc bò 4 chân)', 'Bé di chuyển bằng cách bò hoặc trườn', 'gross_motor', 7, 10, 18, 'WHO'),
('Dùng ngón cái và trỏ nhặt vật nhỏ', 'Kẹp kiểu gọng kìm (pincer grasp)', 'fine_motor', 8, 12, 19, 'WHO/CDC'),
('Đập 2 đồ vào nhau', 'Bé biết đập 2 khối hoặc 2 đồ chơi vào nhau', 'fine_motor', 7, 10, 20, 'CDC'),
('Nói "mama", "baba" có ý nghĩa', 'Bé gọi đúng người (mama = mẹ)', 'language', 8, 12, 21, 'CDC'),
('Hiểu từ "không"', 'Bé dừng lại hoặc nhìn khi nghe "không"', 'language', 8, 10, 22, 'CDC'),
('Chơi ú oà', 'Bé thích trò chơi ú oà, biết chờ đợi', 'cognitive', 6, 9, 23, 'CDC'),
('Vẫy tay chào tạm biệt', 'Bé biết vẫy tay khi ai đó đi', 'social_emotional', 8, 12, 24, 'CDC'),

-- === 10-12 tháng ===
('Đứng vịn', 'Bé đứng bám vào bàn, ghế hoặc tường', 'gross_motor', 8, 12, 25, 'WHO'),
('Bước đi bám vịn (cruising)', 'Bé di chuyển ngang bằng cách bám vào đồ vật', 'gross_motor', 9, 13, 26, 'CDC'),
('Tự bốc ăn', 'Bé dùng tay bốc thức ăn đưa vào miệng', 'fine_motor', 8, 12, 27, 'CDC'),
('Chỉ tay vào đồ vật', 'Bé chỉ tay vào thứ bé muốn', 'language', 9, 14, 28, 'CDC'),
('Nói 1-2 từ đơn', 'Bé nói được ít nhất 1 từ có nghĩa (ngoài mama/baba)', 'language', 10, 14, 29, 'CDC'),
('Bỏ đồ vào hộp và lấy ra', 'Bé biết thả đồ vào hộp rồi lấy ra', 'cognitive', 9, 12, 30, 'CDC'),
('Bắt chước hành động', 'Bé bắt chước vỗ tay, nấu cơm, gọi điện thoại', 'social_emotional', 9, 12, 31, 'CDC'),

-- === 13-18 tháng ===
('Tự đi không cần vịn', 'Bé bước đi tự do ít nhất 10 bước', 'gross_motor', 10, 18, 32, 'WHO'),
('Leo cầu thang có vịn', 'Bé leo bậc thang bằng cách bám tay vịn', 'gross_motor', 14, 20, 33, 'CDC'),
('Xếp 2-3 khối lên nhau', 'Bé chồng khối gỗ lên nhau', 'fine_motor', 12, 18, 34, 'CDC'),
('Dùng thìa (còn rơi)', 'Bé tập dùng thìa xúc ăn, còn đổ nhiều', 'fine_motor', 12, 18, 35, 'CDC'),
('Nói 5-10 từ', 'Vốn từ của bé mở rộng', 'language', 12, 18, 36, 'CDC'),
('Hiểu chỉ dẫn đơn giản', 'Bé hiểu và làm theo: "đưa cho mẹ", "ngồi xuống"', 'language', 12, 18, 37, 'CDC'),
('Chơi giả vờ đơn giản', 'Bé giả vờ cho búp bê ăn, nấu cơm', 'cognitive', 14, 20, 38, 'CDC'),
('Nhận biết bộ phận cơ thể', 'Bé chỉ đúng mũi, mắt, miệng khi được hỏi', 'cognitive', 14, 20, 39, 'CDC'),

-- === 19-24 tháng ===
('Chạy', 'Bé chạy được (khác với đi nhanh)', 'gross_motor', 16, 24, 40, 'WHO'),
('Đá bóng', 'Bé đá quả bóng về phía trước', 'gross_motor', 18, 24, 41, 'CDC'),
('Xếp 4-6 khối', 'Bé xếp tháp cao 4-6 khối', 'fine_motor', 18, 24, 42, 'CDC'),
('Vẽ nét thẳng', 'Bé cầm bút chì và vẽ đường thẳng', 'fine_motor', 18, 24, 43, 'CDC'),
('Nói câu 2 từ', 'Bé ghép 2 từ: "mẹ bế", "uống sữa"', 'language', 18, 24, 44, 'CDC'),
('Vốn từ 50+ từ', 'Bé nói được ít nhất 50 từ đơn', 'language', 18, 24, 45, 'CDC'),
('Chơi cạnh nhau (parallel play)', 'Bé chơi cạnh bạn nhưng chưa chơi cùng', 'social_emotional', 18, 24, 46, 'CDC'),
('Bắt đầu nói "không"', 'Bé thể hiện ý muốn bằng cách nói không', 'social_emotional', 18, 24, 47, 'CDC'),

-- === 25-36 tháng ===
('Nhảy bằng 2 chân', 'Bé nhảy cả 2 chân rời khỏi mặt đất', 'gross_motor', 24, 30, 48, 'CDC'),
('Đạp xe 3 bánh', 'Bé ngồi và đạp xe 3 bánh tiến về trước', 'gross_motor', 30, 36, 49, 'CDC'),
('Vẽ hình tròn', 'Bé vẽ được hình tròn khép kín', 'fine_motor', 24, 36, 50, 'CDC'),
('Cắt bằng kéo (có giúp)', 'Bé bắt đầu sử dụng kéo an toàn', 'fine_motor', 30, 36, 51, 'CDC'),
('Nói câu 3-4 từ', 'Bé nói câu dài hơn: "con muốn ăn bánh"', 'language', 24, 30, 52, 'CDC'),
('Kể chuyện đơn giản', 'Bé kể lại điều đã xảy ra bằng 2-3 câu', 'language', 30, 36, 53, 'CDC'),
('Chơi giả vờ phức tạp', 'Bé đóng vai bác sĩ, cô giáo, nấu ăn phức tạp', 'cognitive', 24, 36, 54, 'CDC'),
('Phân biệt màu sắc cơ bản', 'Bé gọi tên đúng ít nhất 3 màu', 'cognitive', 30, 36, 55, 'CDC'),
('Chơi lần lượt với bạn', 'Bé biết chờ lượt khi chơi với bạn', 'social_emotional', 24, 36, 56, 'CDC'),
('Tự mặc áo đơn giản', 'Bé tự kéo áo, mặc giày dép', 'fine_motor', 30, 36, 57, 'CDC'),

-- Giác quan
('Phản ứng với âm thanh lớn', 'Bé giật mình hoặc quay đầu khi có tiếng động', 'sensory', 0, 1, 58, 'WHO'),
('Nhìn theo mặt người', 'Bé di chuyển mắt theo khuôn mặt', 'sensory', 0, 2, 59, 'WHO'),
('Phản ứng với các kết cấu khác nhau', 'Bé thích hoặc không thích chạm vào các bề mặt', 'sensory', 4, 8, 60, 'CDC');

-- ============================================================
-- 4. TEST USERS — Create via GoTrue Admin API (NOT SQL)
-- pgcrypto bcrypt is NOT compatible with GoTrue password verification.
-- Use: scripts/create-user.sh +84969427306 123456 "Admin" dad
-- Or:  curl -X POST $SUPABASE_URL/auth/v1/admin/users ...
-- ============================================================

-- ============================================================
-- Done! Seed data loaded.
-- After seeding, create test user via:
--   cd packages/supabase
--   SUPABASE_SERVICE_ROLE_KEY=<key> ./scripts/create-user.sh +84969427306 123456 Admin dad
-- ============================================================
