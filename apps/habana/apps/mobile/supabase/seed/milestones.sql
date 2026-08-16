-- Mốc phát triển trẻ em 0-36 tháng
-- Nguồn: CDC + WHO developmental milestones
-- category: motor (vận động), cognitive (nhận thức), social (xã hội), language (ngôn ngữ)

INSERT INTO milestones (id, name, description, category, expected_month) VALUES
  -- 0-3 tháng
  (gen_random_uuid(), 'Ngẩng đầu khi nằm sấp', 'Bé có thể nâng đầu khi nằm sấp', 'motor', 1),
  (gen_random_uuid(), 'Mỉm cười đáp lại', 'Mỉm cười khi được nói chuyện', 'social', 2),
  (gen_random_uuid(), 'Theo dõi vật di chuyển', 'Mắt theo dõi đồ vật di chuyển', 'cognitive', 2),
  (gen_random_uuid(), 'Phát ra âm thanh', 'Phát âm "oo", "aa"', 'language', 2),
  (gen_random_uuid(), 'Giữ đầu vững', 'Giữ đầu thẳng khi được bế', 'motor', 3),

  -- 4-6 tháng
  (gen_random_uuid(), 'Lật người', 'Lật từ ngửa sang sấp hoặc ngược lại', 'motor', 4),
  (gen_random_uuid(), 'Cầm nắm đồ vật', 'Với tay và cầm đồ chơi', 'motor', 4),
  (gen_random_uuid(), 'Cười thành tiếng', 'Cười lớn', 'social', 4),
  (gen_random_uuid(), 'Nhận biết người quen', 'Phân biệt người quen/lạ', 'social', 5),
  (gen_random_uuid(), 'Bập bẹ phụ âm', 'Nói "ba-ba", "ma-ma" (chưa có nghĩa)', 'language', 6),
  (gen_random_uuid(), 'Ngồi có hỗ trợ', 'Ngồi khi được đỡ', 'motor', 6),

  -- 7-9 tháng
  (gen_random_uuid(), 'Ngồi không cần hỗ trợ', 'Tự ngồi vững', 'motor', 7),
  (gen_random_uuid(), 'Bò', 'Bắt đầu bò hoặc trườn', 'motor', 8),
  (gen_random_uuid(), 'Chuyền đồ tay này sang tay kia', 'Chuyển đồ vật giữa hai tay', 'motor', 7),
  (gen_random_uuid(), 'Hiểu "không"', 'Phản ứng khi nghe từ "không"', 'language', 8),
  (gen_random_uuid(), 'Vẫy tay bye-bye', 'Bắt chước vẫy tay', 'social', 9),
  (gen_random_uuid(), 'Lo lắng với người lạ', 'Khóc hoặc bám mẹ khi gặp người lạ', 'social', 8),

  -- 10-12 tháng
  (gen_random_uuid(), 'Đứng có bám', 'Tự kéo để đứng, bám vào đồ vật', 'motor', 10),
  (gen_random_uuid(), 'Gắp nhỏ (pincer grasp)', 'Dùng ngón cái và ngón trỏ gắp vật nhỏ', 'motor', 10),
  (gen_random_uuid(), 'Nói từ đầu tiên', 'Nói "ba", "mẹ" có nghĩa', 'language', 12),
  (gen_random_uuid(), 'Bước đi đầu tiên', 'Đi vài bước không cần hỗ trợ', 'motor', 12),
  (gen_random_uuid(), 'Chỉ tay vào đồ vật', 'Chỉ tay khi muốn gì', 'language', 12),

  -- 13-18 tháng
  (gen_random_uuid(), 'Đi vững', 'Đi bộ tự tin, ít ngã', 'motor', 15),
  (gen_random_uuid(), 'Xếp 2-3 khối', 'Xếp chồng 2-3 khối gỗ', 'cognitive', 15),
  (gen_random_uuid(), 'Nói 10+ từ', 'Vốn từ vựng 10 từ trở lên', 'language', 18),
  (gen_random_uuid(), 'Uống bằng cốc', 'Tự uống nước bằng cốc', 'motor', 18),
  (gen_random_uuid(), 'Chơi giả vờ', 'Giả vờ cho búp bê ăn, gọi điện...', 'cognitive', 18),

  -- 19-24 tháng
  (gen_random_uuid(), 'Chạy', 'Bắt đầu chạy', 'motor', 20),
  (gen_random_uuid(), 'Nói câu 2 từ', 'Ghép 2 từ: "mẹ ơi", "muốn sữa"', 'language', 24),
  (gen_random_uuid(), 'Leo cầu thang', 'Leo cầu thang có bám', 'motor', 24),
  (gen_random_uuid(), 'Chơi cùng bạn', 'Bắt đầu chơi song song với bạn', 'social', 24),

  -- 25-36 tháng
  (gen_random_uuid(), 'Nhảy 2 chân', 'Nhảy bằng hai chân', 'motor', 30),
  (gen_random_uuid(), 'Nói câu 3-4 từ', 'Câu dài hơn, dễ hiểu hơn', 'language', 30),
  (gen_random_uuid(), 'Mặc quần áo đơn giản', 'Tự mặc/cởi một số quần áo', 'motor', 36),
  (gen_random_uuid(), 'Chơi tưởng tượng', 'Chơi đóng vai, kể chuyện', 'cognitive', 36),
  (gen_random_uuid(), 'Đếm 1-3', 'Đếm số đơn giản', 'cognitive', 36)
ON CONFLICT DO NOTHING;
