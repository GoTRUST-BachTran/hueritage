# Skill: Privacy Scan

## Mục đích

Quét mã nguồn để phát hiện rò rỉ PII (Personally Identifiable Information), đặc biệt quan trọng với HaBaNa (dữ liệu trẻ em — COPPA compliance) và Travel (thông tin khách hàng, passport).

## Khi nào chạy

- Trước mỗi release
- Sau khi thêm tính năng liên quan đến user data
- Trong code review
- Định kỳ hàng tuần

## Các bước thực hiện

### 1. Quét PII trong console.log / Logger

```bash
# Tìm log statements có thể chứa PII
grep -rn "console\.\(log\|warn\|info\|debug\|error\)" \
  --include="*.ts" --include="*.tsx" --include="*.js" \
  --exclude-dir=node_modules --exclude-dir=.expo --exclude-dir=dist \
  . | grep -i "email\|phone\|name\|address\|birth\|password\|token\|cccd\|cmnd\|passport"

# Tìm trong backend (Express)
grep -rn "logger\.\|console\.\|winston\.\|pino\." \
  --include="*.ts" --include="*.js" \
  --exclude-dir=node_modules --exclude-dir=dist \
  . | grep -i "user\|child\|baby\|email\|phone\|password"
```

**Quy tắc:** KHÔNG bao giờ log:
- Email, số điện thoại, họ tên đầy đủ
- Ngày sinh, địa chỉ
- Số CCCD/CMND/Passport
- Dữ liệu trẻ em (tên, cân nặng, chiều cao, ảnh)
- Token, password, API keys

### 2. Quét hardcoded secrets và tokens

```bash
# Tìm hardcoded API keys, tokens, secrets
grep -rn \
  "sk_live\|sk_test\|pk_live\|pk_test\|api_key\|apikey\|secret_key\|secretkey\|access_token\|bearer " \
  --include="*.ts" --include="*.tsx" --include="*.js" --include="*.json" \
  --exclude-dir=node_modules --exclude-dir=.expo --exclude-dir=dist \
  --exclude="package-lock.json" --exclude="*.lock" \
  .

# Tìm Supabase keys hardcoded (phải dùng env vars)
grep -rn "eyJ[A-Za-z0-9_-]*\.[A-Za-z0-9_-]*\.[A-Za-z0-9_-]*" \
  --include="*.ts" --include="*.tsx" --include="*.js" \
  --exclude-dir=node_modules --exclude-dir=.expo \
  .

# Tìm số điện thoại VN hardcoded
grep -rn "0[0-9]\{9\}\|84[0-9]\{9\}\|+84[0-9]\{9\}" \
  --include="*.ts" --include="*.tsx" --include="*.js" \
  --exclude-dir=node_modules --exclude-dir=.expo \
  --exclude="*.test.*" --exclude="*.spec.*" \
  .
```

### 3. Kiểm tra dữ liệu trẻ em không gửi lên analytics

```bash
# Tìm analytics/tracking calls
grep -rn "analytics\.\|track(\|logEvent\|Analytics\.\|Amplitude\.\|Firebase\.\|Sentry\." \
  --include="*.ts" --include="*.tsx" \
  --exclude-dir=node_modules --exclude-dir=.expo \
  .

# Nếu tìm thấy, kiểm tra KHÔNG có child data trong payload:
# - Tên bé
# - Ngày sinh bé
# - Cân nặng, chiều cao
# - Ảnh bé
# - Health records
```

**COPPA quy định:** Với app dành cho trẻ em dưới 13 tuổi:
- KHÔNG thu thập dữ liệu cá nhân trẻ em nếu không có parental consent
- KHÔNG gửi child data lên third-party analytics
- KHÔNG dùng advertising identifiers

### 4. Kiểm tra Supabase RLS cho bảng chứa PII

```sql
-- Liệt kê bảng chứa PII và kiểm tra RLS
SELECT t.tablename, t.rowsecurity,
  (SELECT COUNT(*) FROM pg_policies p WHERE p.tablename = t.tablename) as policy_count
FROM pg_tables t
WHERE t.schemaname = 'public'
  AND t.tablename IN (
    'profiles', 'children', 'users', 'contacts',
    'bookings', 'travelers', 'payments',
    'health_records', 'growth_records', 'milestones'
  )
ORDER BY t.tablename;

-- PHẢI: rowsecurity = true VÀ policy_count > 0 cho TẤT CẢ bảng PII
```

### 5. Kiểm tra consent flow

```bash
# Tìm consent/terms acceptance trong code
grep -rn "consent\|terms\|privacy\|agreement\|accept\|opt.in\|opt.out\|gdpr\|coppa" \
  --include="*.ts" --include="*.tsx" \
  --exclude-dir=node_modules --exclude-dir=.expo \
  -i .

# Verify:
# - Có màn hình Terms & Conditions trước khi tạo account
# - Có parental consent trước khi thêm child data
# - Có cơ chế delete account và tất cả data liên quan
```

### 6. Kiểm tra data retention và deletion

```bash
# Tìm delete/soft-delete logic
grep -rn "deleteUser\|deleteAccount\|removeData\|purge\|anonymize\|softDelete\|deletedAt" \
  --include="*.ts" --include="*.tsx" --include="*.js" \
  --exclude-dir=node_modules \
  .

# Kiểm tra Supabase có CASCADE delete cho child data
grep -rn "ON DELETE CASCADE\|ON DELETE SET NULL" \
  --include="*.sql" \
  .
```

### 7. Kiểm tra network requests không gửi PII qua HTTP

```bash
# Tìm HTTP (không phải HTTPS) requests
grep -rn "http://" \
  --include="*.ts" --include="*.tsx" --include="*.js" --include="*.json" \
  --exclude-dir=node_modules --exclude-dir=.expo \
  . | grep -v "localhost\|127.0.0.1\|http://schemas\|http://www.w3.org"

# Tất cả API calls PHẢI dùng HTTPS
```

## Tiêu chí đạt

- [ ] 0 PII trong console.log/logger statements
- [ ] 0 hardcoded secrets, tokens, hoặc API keys
- [ ] 0 số điện thoại/email hardcoded trong source code
- [ ] Không có child data trong analytics events
- [ ] Tất cả bảng PII có RLS enabled với policies
- [ ] Consent flow tồn tại cho account creation và child data
- [ ] Có cơ chế delete account và cascade data
- [ ] Tất cả API calls dùng HTTPS
