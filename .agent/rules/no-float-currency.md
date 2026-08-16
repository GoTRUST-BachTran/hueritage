# Không dùng Float cho tiền tệ

> Áp dụng: Travel (Prisma), HaBaNa (Supabase)

## Quy tắc

Tiền tệ (VND) PHẢI dùng **Integer**, TUYỆT ĐỐI KHÔNG dùng `float` / `double` / `Float` / `Decimal`.

VND không có phần thập phân → Integer là đủ và chính xác.

## Prisma (Travel)

```prisma
// SAI
model Booking {
  price     Float
  total     Decimal
}

// ĐÚNG
model Booking {
  price     Int    // VND, đơn vị: đồng
  total     Int
}
```

## Supabase / PostgreSQL (HaBaNa)

```sql
-- SAI
CREATE TABLE purchases (
  amount numeric(10,2),
  price  double precision
);

-- ĐÚNG
CREATE TABLE purchases (
  amount integer NOT NULL,  -- VND
  price  integer NOT NULL
);
```

## TypeScript

```typescript
// SAI
const total: number = price * 1.1; // floating point arithmetic
const display = total.toFixed(0);

// ĐÚNG
const total: number = Math.round(price * 1.1); // luôn round khi tính toán
// Hoặc tính bằng integer arithmetic:
const tax = Math.floor(price * 10 / 100); // 10% tax
const total = price + tax;
```

## Lý do

- `0.1 + 0.2 = 0.30000000000000004` trong JavaScript/PostgreSQL float
- VND không có xu → không cần thập phân
- Integer arithmetic luôn chính xác
- Tránh bug tính sai tiền cho khách hàng
