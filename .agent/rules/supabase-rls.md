# Supabase Row Level Security (RLS)

> Áp dụng: HaBaNa (Supabase)

## Quy tắc TUYỆT ĐỐI

**MỌI bảng trong Supabase PHẢI có RLS enabled.** Không có ngoại lệ.

## Helper Functions

Tạo và sử dụng các helper functions để đảm bảo nhất quán:

```sql
-- Kiểm tra trẻ thuộc về user hiện tại
CREATE OR REPLACE FUNCTION is_my_child(p_child_id uuid)
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM children
    WHERE id = p_child_id
      AND family_id IN (
        SELECT family_id FROM family_members
        WHERE user_id = auth.uid()
      )
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Kiểm tra user thuộc gia đình
CREATE OR REPLACE FUNCTION is_my_family(p_family_id uuid)
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM family_members
    WHERE family_id = p_family_id
      AND user_id = auth.uid()
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;
```

## Pattern tạo RLS Policy

Mỗi bảng mới PHẢI có ít nhất 4 policies (SELECT, INSERT, UPDATE, DELETE):

```sql
-- Ví dụ: bảng growth_records liên kết qua child_id
ALTER TABLE growth_records ENABLE ROW LEVEL SECURITY;

CREATE POLICY "select_own" ON growth_records
  FOR SELECT USING (is_my_child(child_id));

CREATE POLICY "insert_own" ON growth_records
  FOR INSERT WITH CHECK (is_my_child(child_id));

CREATE POLICY "update_own" ON growth_records
  FOR UPDATE USING (is_my_child(child_id));

CREATE POLICY "delete_own" ON growth_records
  FOR DELETE USING (is_my_child(child_id));
```

Bảng liên kết qua `family_id`:

```sql
CREATE POLICY "select_own" ON family_settings
  FOR SELECT USING (is_my_family(family_id));
```

## Kiểm tra RLS đã bật

Chạy query sau để tìm bảng CHƯA bật RLS:

```sql
SELECT schemaname, tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
  AND rowsecurity = false;
```

**Kết quả phải trả về 0 rows.** Nếu có bảng chưa bật RLS → phải fix ngay trước khi merge.

## Checklist khi tạo bảng mới

- [ ] `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;`
- [ ] Policy SELECT sử dụng `is_my_child()` hoặc `is_my_family()`
- [ ] Policy INSERT với `WITH CHECK`
- [ ] Policy UPDATE
- [ ] Policy DELETE
- [ ] Chạy verify query — 0 bảng thiếu RLS
