# Database Change Workflow

## Tổng quan

Quy trình thay đổi database schema cho cả hai project trong monorepo.

- **Travel**: PostgreSQL + Prisma ORM
- **HaBaNa**: Supabase (PostgreSQL) + Supabase Client

**Skills**: `prisma_migration_check`, `supabase_rls_check`

---

## Naming Conventions

### Migration name
```
YYYYMMDD_mô_tả_ngắn

# Ví dụ:
20260319_add_booking_status
20260319_create_baby_growth_table
```

### Table / Column names
- Snake_case cho tất cả: `baby_profiles`, `growth_records`
- Primary key: `id` (UUID preferred)
- Foreign key: `<table_singular>_id` (VD: `user_id`, `baby_id`)
- Timestamps: `created_at`, `updated_at` (auto-managed)
- Boolean: prefix `is_` hoặc `has_` (VD: `is_active`, `has_paid`)
- Enum columns: singular noun (VD: `status`, `role`, `type`)

---

## Path A: Travel (Prisma)

### Step 1: Schema Design

```prisma
// apps/travel/backend/prisma/schema.prisma

// Thêm/sửa model
model Booking {
  id        String   @id @default(uuid())
  status    BookingStatus @default(PENDING)
  userId    String   @map("user_id")
  user      User     @relation(fields: [userId], references: [id])
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")

  @@map("bookings")
}
```

### Checklist thiết kế
- [ ] Tên table/column theo naming conventions
- [ ] Foreign keys có `@relation` đúng
- [ ] Index cho các column thường query (`@@index`)
- [ ] Enum values rõ ràng, không trùng nghĩa
- [ ] Nullable chỉ khi thật sự cần (`?`)
- [ ] Default values hợp lý

### Step 2: Tạo Migration

```bash
cd apps/travel/backend

# Tạo migration (chưa apply)
npx prisma migrate dev --name <tên_migration> --create-only

# Review SQL file được tạo
cat prisma/migrations/<timestamp>_<tên>/migration.sql
```

### Checklist migration
- [ ] Chạy `prisma_migration_check` skill
- [ ] Review SQL — không có DROP TABLE/COLUMN không mong muốn
- [ ] Nếu đổi tên column → dùng ALTER RENAME, không DROP + ADD
- [ ] Nếu thêm NOT NULL column vào table có data → cần DEFAULT value

### Step 3: Test Rollback

```bash
# Kiểm tra migration có thể rollback
# Prisma không có built-in rollback, nên:

# 1. Backup trước khi apply
pg_dump -h localhost -U postgres travel_db > backup_before_migration.sql

# 2. Apply migration
npx prisma migrate dev

# 3. Nếu có vấn đề, restore
psql -h localhost -U postgres travel_db < backup_before_migration.sql
```

### Step 4: Update Seed

```bash
# Cập nhật seed data nếu cần
# apps/travel/backend/prisma/seed.ts

npx prisma db seed
```

### Checklist seed
- [ ] Seed data phù hợp với schema mới
- [ ] Không có seed data chứa secrets thật
- [ ] Seed idempotent (chạy lại không lỗi) — dùng upsert

### Step 5: Apply & Generate

```bash
cd apps/travel/backend

# Apply migration
npx prisma migrate dev

# Generate Prisma client (tự động sau migrate dev, nhưng chắc chắn)
npx prisma generate

# Verify
npx prisma studio  # Mở GUI xem data
```

---

## Path B: HaBaNa (Supabase)

### Step 1: Schema Design

```sql
-- Thiết kế bảng mới
CREATE TABLE baby_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  date_of_birth DATE NOT NULL,
  gender TEXT CHECK (gender IN ('male', 'female')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Index
CREATE INDEX idx_baby_profiles_user_id ON baby_profiles(user_id);
```

### Checklist thiết kế
- [ ] Foreign key tới `auth.users(id)` cho user-owned data
- [ ] `ON DELETE CASCADE` cho child records
- [ ] `CHECK` constraints cho enum-like columns
- [ ] UUID primary keys (không dùng serial)
- [ ] `TIMESTAMPTZ` (không dùng `TIMESTAMP`)

### Step 2: Tạo Migration

```bash
cd apps/habana

# Tạo migration file
supabase migration new <tên_migration>

# Sửa file migration vừa tạo
# supabase/migrations/<timestamp>_<tên>.sql
```

### Step 3: Thêm RLS Policies

> **BẮT BUỘC** cho mọi table chứa user data trong HaBaNa.

```sql
-- Enable RLS
ALTER TABLE baby_profiles ENABLE ROW LEVEL SECURITY;

-- User chỉ thấy data của mình
CREATE POLICY "Users can view own baby profiles"
  ON baby_profiles FOR SELECT
  USING (auth.uid() = user_id);

-- User chỉ tạo data cho mình
CREATE POLICY "Users can insert own baby profiles"
  ON baby_profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- User chỉ sửa data của mình
CREATE POLICY "Users can update own baby profiles"
  ON baby_profiles FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- User chỉ xóa data của mình
CREATE POLICY "Users can delete own baby profiles"
  ON baby_profiles FOR DELETE
  USING (auth.uid() = user_id);
```

### Checklist RLS
- [ ] Chạy `supabase_rls_check` skill
- [ ] RLS enabled cho mọi table mới
- [ ] Policy cho SELECT, INSERT, UPDATE, DELETE
- [ ] Không có policy quá rộng (VD: `USING (true)` trên PII table)
- [ ] Service role bypass chỉ dùng cho server-side functions
- [ ] Test: user A không thấy data của user B

### Step 4: Generate Types

```bash
cd apps/habana

# Generate TypeScript types từ schema
supabase gen types typescript --local > src/types/supabase.ts

# Hoặc từ remote project
supabase gen types typescript --project-id <project-id> > src/types/supabase.ts
```

### Step 5: Test

```bash
cd apps/habana

# Reset local DB và apply tất cả migrations
supabase db reset

# Verify trên Supabase Studio
# http://localhost:54323 (local)

# Chạy app tests
npm test
```

### Step 6: Apply to Production

```bash
# Push migration lên Supabase production
supabase db push

# Verify trên Supabase Dashboard
# https://app.supabase.com/project/<project-id>
```

---

## Safety Checks — Cả hai projects

### Trước khi apply lên production
- [ ] Migration đã test thành công trên local
- [ ] Backup database production trước khi apply
- [ ] Không có breaking change cho existing API
- [ ] Nếu đổi column type → có migration path cho data hiện tại
- [ ] Nếu xóa column → confirm không còn code nào reference

### Destructive operations — CẦN CẨN TRỌNG
| Operation | Rủi ro | Giải pháp |
|-----------|--------|-----------|
| DROP TABLE | Mất toàn bộ data | Backup trước, soft delete thay thế |
| DROP COLUMN | Mất data column | Rename + deprecate trước, xóa sau |
| ALTER TYPE | Có thể mất data | Tạo column mới, migrate data, xóa cũ |
| NOT NULL trên column có data | Migration fail | Thêm DEFAULT hoặc backfill trước |

### Rollback Plan
1. Luôn có file SQL rollback (hoặc biết cách viết reverse migration)
2. Backup trước mỗi migration production
3. Test rollback trên local trước khi apply production
4. Nếu rollback phức tạp → deploy fix-forward thay vì rollback
