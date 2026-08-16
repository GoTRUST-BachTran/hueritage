# Skill: Prisma Migration Check

## Mục đích

Kiểm tra và validate Prisma migrations cho Travel project (Express + Prisma). Đảm bảo migration an toàn, có thể rollback, và tuân thủ conventions.

## Khi nào chạy

- Sau khi tạo migration mới bằng `npx prisma migrate dev`
- Trước khi deploy migration lên staging/production
- Trong code review có thay đổi schema

## Các bước thực hiện

### 1. Validate Prisma schema

```bash
# Kiểm tra schema hợp lệ
npx prisma validate

# Format schema (kiểm tra có diff không)
npx prisma format --check 2>/dev/null || npx prisma format
```

### 2. Kiểm tra migration có thể reverse

```bash
# Liệt kê tất cả migrations
ls -la prisma/migrations/

# Đọc migration mới nhất
LATEST=$(ls -t prisma/migrations/ | head -1)
echo "Migration mới nhất: $LATEST"
cat "prisma/migrations/$LATEST/migration.sql"
```

**Kiểm tra thủ công:**
- Mỗi `CREATE TABLE` → có thể `DROP TABLE` để rollback
- Mỗi `ALTER TABLE ADD COLUMN` → có thể `ALTER TABLE DROP COLUMN`
- Mỗi `CREATE INDEX` → có thể `DROP INDEX`

### 3. Quét lệnh DROP nguy hiểm trong production

```bash
# Tìm DROP statements — CẦN XEM XÉT KỸ trước khi deploy production
grep -rn "DROP TABLE\|DROP COLUMN\|DROP INDEX\|DROP CONSTRAINT\|DROP DATABASE" \
  prisma/migrations/ \
  --include="*.sql"

# Nếu tìm thấy DROP:
# - Có migration backup data trước không?
# - Đã chạy trên staging chưa?
# - Có rollback plan không?
```

**Quy tắc:** KHÔNG được có `DROP TABLE` hoặc `DROP COLUMN` trong production migration mà không có kế hoạch backup data.

### 4. Kiểm tra naming conventions

```bash
# Tên migration phải mô tả rõ thay đổi
ls prisma/migrations/ | grep -v migration_lock

# Convention: YYYYMMDDHHMMSS_mo_ta_thay_doi
# Ví dụ tốt: 20260319120000_add_booking_status_column
# Ví dụ xấu: 20260319120000_update
```

```bash
# Kiểm tra tên bảng: snake_case, số nhiều
grep -oP 'CREATE TABLE\s+"?\K\w+' prisma/migrations/**/*.sql 2>/dev/null

# Kiểm tra tên cột: snake_case
grep -oP 'ADD COLUMN\s+"?\K\w+' prisma/migrations/**/*.sql 2>/dev/null
```

**Prisma model conventions:**
- Model name: PascalCase, số ít (`Booking`, `TravelPackage`)
- Field name: camelCase (`createdAt`, `userId`)
- Table name (@@map): snake_case, số nhiều (`bookings`, `travel_packages`)

### 5. Verify seed data idempotent

```bash
# Đọc seed file
cat prisma/seed.ts 2>/dev/null || cat prisma/seed.js 2>/dev/null

# Kiểm tra seed dùng upsert thay vì create
grep -n "\.create\b\|\.createMany" prisma/seed.ts 2>/dev/null || \
grep -n "\.create\b\|\.createMany" prisma/seed.js 2>/dev/null

# PHẢI dùng upsert hoặc kiểm tra tồn tại trước khi tạo
# Seed phải chạy được nhiều lần mà không lỗi duplicate
```

### 6. Kiểm tra kiểu dữ liệu tiền tệ

```bash
# KHÔNG dùng Int hoặc Float cho currency — PHẢI dùng Decimal
grep -n "Int\|Float" prisma/schema.prisma | grep -i "price\|amount\|cost\|fee\|total\|payment\|revenue\|salary"

# Nếu tìm thấy → PHẢI đổi sang Decimal
# Ví dụ đúng:
#   price     Decimal  @db.Decimal(12, 2)
#   amount    Decimal  @db.Decimal(15, 2)
```

```bash
# Kiểm tra trong migration SQL
grep -rn "INTEGER\|REAL\|FLOAT" prisma/migrations/ --include="*.sql" | \
  grep -i "price\|amount\|cost\|fee\|total\|payment"

# PHẢI dùng DECIMAL hoặc NUMERIC
```

### 7. Kiểm tra indexes cho performance

```bash
# Liệt kê indexes trong schema
grep -n "@@index\|@unique\|@@unique\|@@id" prisma/schema.prisma

# Các trường thường cần index:
# - Foreign keys (userId, bookingId, ...)
# - Trường filter phổ biến (status, createdAt, ...)
# - Trường sort (createdAt, updatedAt, ...)
```

### 8. Chạy migration trên môi trường test

```bash
# Reset database test và chạy lại tất cả migrations
DATABASE_URL="postgresql://test:test@localhost:5432/travel_test" \
  npx prisma migrate reset --force --skip-seed

# Nếu lỗi → migration có vấn đề, cần sửa trước khi deploy

# Verify schema đồng bộ
npx prisma migrate status
```

## Tiêu chí đạt

- [ ] `npx prisma validate` thành công, không lỗi
- [ ] Không có `DROP TABLE`/`DROP COLUMN` trong production migration (trừ khi có kế hoạch)
- [ ] Tên migration mô tả rõ thay đổi
- [ ] Seed data dùng `upsert`, chạy được nhiều lần
- [ ] Không dùng `Int`/`Float` cho trường tiền tệ — chỉ `Decimal`
- [ ] Các trường filter/sort phổ biến có index
- [ ] Migration chạy thành công trên database test
