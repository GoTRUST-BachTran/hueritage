# Skill: Supabase RLS Check

## Mục đích

Kiểm tra tất cả bảng Supabase đã bật Row Level Security (RLS) và có policy phù hợp. Đảm bảo không có bảng nào bị lộ dữ liệu do thiếu RLS — đặc biệt quan trọng với dữ liệu trẻ em trong HaBaNa.

## Khi nào chạy

- Sau khi tạo migration mới
- Sau khi thêm bảng mới vào Supabase
- Trước mỗi release
- Trong code review có thay đổi schema

## Các bước thực hiện

### 1. Tìm bảng chưa bật RLS

Chạy SQL query trên Supabase (SQL Editor hoặc `psql`):

```sql
-- Liệt kê tất cả bảng trong schema public chưa bật RLS
SELECT schemaname, tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
  AND rowsecurity = false
ORDER BY tablename;
```

**Kết quả mong đợi:** Không có bảng nào trả về (0 rows). Nếu có bảng xuất hiện → PHẢI bật RLS ngay.

### 2. Kiểm tra migration files có ENABLE ROW LEVEL SECURITY

```bash
# Tìm tất cả migration files
find supabase/migrations -name "*.sql" -type f | sort

# Kiểm tra mỗi CREATE TABLE có kèm ENABLE RLS không
grep -l "CREATE TABLE" supabase/migrations/*.sql | while read f; do
  tables=$(grep -oP 'CREATE TABLE\s+(?:public\.)?\K\w+' "$f")
  for t in $tables; do
    if ! grep -q "ENABLE ROW LEVEL SECURITY.*$t\|$t.*ENABLE ROW LEVEL SECURITY\|ALTER TABLE.*$t.*ENABLE ROW LEVEL SECURITY" "$f"; then
      echo "CẢNH BÁO: Bảng '$t' trong $f THIẾU ENABLE ROW LEVEL SECURITY"
    fi
  done
done
```

### 3. Kiểm tra helper functions tồn tại

```sql
-- Kiểm tra các helper functions dùng trong RLS policies
SELECT routine_name, routine_type
FROM information_schema.routines
WHERE routine_schema = 'public'
  AND routine_name IN ('is_my_child', 'is_my_family', 'is_owner', 'auth_uid');
```

**Các function bắt buộc:**
- `is_my_child(child_id uuid)` — Xác nhận child thuộc về user hiện tại
- `is_my_family(family_id uuid)` — Xác nhận user thuộc family

Nếu thiếu, kiểm tra trong migrations:

```bash
grep -rn "CREATE.*FUNCTION.*is_my_child\|CREATE.*FUNCTION.*is_my_family" supabase/migrations/
```

### 4. Liệt kê policies cho từng bảng

```sql
-- Liệt kê tất cả RLS policies
SELECT
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;
```

### 5. Kiểm tra đủ CRUD policies

Mỗi bảng user-facing cần tối thiểu:

| Operation | Policy | Ví dụ |
|-----------|--------|-------|
| SELECT | Chỉ xem dữ liệu của mình | `auth.uid() = user_id` |
| INSERT | Chỉ tạo cho mình | `WITH CHECK (auth.uid() = user_id)` |
| UPDATE | Chỉ sửa của mình | `USING (auth.uid() = user_id)` |
| DELETE | Chỉ xoá của mình | `USING (auth.uid() = user_id)` |

```sql
-- Tìm bảng có RLS nhưng thiếu policy
SELECT t.tablename
FROM pg_tables t
LEFT JOIN pg_policies p ON t.tablename = p.tablename AND t.schemaname = p.schemaname
WHERE t.schemaname = 'public'
  AND t.rowsecurity = true
GROUP BY t.tablename
HAVING COUNT(p.policyname) = 0;
```

### 6. Kiểm tra service_role không bị lộ

```bash
# Scan code cho service_role key — KHÔNG được có trong client code
grep -rn "service_role\|supabase_service\|SUPABASE_SERVICE" \
  --include="*.ts" --include="*.tsx" --include="*.js" \
  --exclude-dir=node_modules --exclude-dir=.expo \
  apps/habana/

# Kiểm tra .env không bị commit
git ls-files | grep -i "\.env$\|\.env\.local$\|\.env\.production$"
```

## Tiêu chí đạt

- [ ] 0 bảng public có `rowsecurity = false`
- [ ] Mỗi bảng có đủ RLS policies cho SELECT/INSERT/UPDATE/DELETE
- [ ] Helper functions `is_my_child`, `is_my_family` tồn tại
- [ ] Không có `service_role` key trong client code
- [ ] Không có `.env` file nào bị commit vào git
