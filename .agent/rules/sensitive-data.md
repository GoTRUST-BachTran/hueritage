# Bảo vệ dữ liệu nhạy cảm

> Áp dụng: Travel, HaBaNa

## Quy tắc BẮT BUỘC

### 1. Không log PII

```typescript
// CẤM
console.log('User:', user.email, user.phone);
console.error(`Lỗi thanh toán cho ${user.name}`, error);
Sentry.captureException(error, { extra: { childName, dob } });

// ĐÚNG
console.log('User ID:', user.id);
console.error(`Lỗi thanh toán cho user_id=${user.id}`, error.code);
Sentry.captureException(error, { extra: { userId: user.id } });
```

### 2. Không PII trong error messages

Error messages trả về client KHÔNG được chứa dữ liệu nhạy cảm:

```typescript
// CẤM
throw new Error(`Email ${email} đã tồn tại`);
res.status(400).json({ error: `SĐT ${phone} không hợp lệ` });

// ĐÚNG
throw new Error('Email đã tồn tại');
res.status(400).json({ error: 'Số điện thoại không hợp lệ' });
```

### 3. Encrypt at rest

- Supabase: bật encryption at rest (mặc định trên Supabase hosted).
- Backup database phải được encrypt.
- Không lưu plaintext password, token, secret trong code hoặc database.

### 4. Transport — HTTPS only

- Mọi API call phải qua HTTPS.
- Không cho phép HTTP fallback trong production.
- Supabase client tự động dùng HTTPS — không override.

### 5. File Storage (ảnh trẻ)

Ảnh trẻ em lưu trong **Supabase Storage** với bucket **private**:

```typescript
// ĐÚNG — private bucket, chỉ owner truy cập qua RLS
const { data } = await supabase.storage
  .from('children-photos')  // private bucket
  .upload(`${childId}/${fileName}`, file);

// Tạo signed URL (có thời hạn) để hiển thị
const { data: url } = await supabase.storage
  .from('children-photos')
  .createSignedUrl(path, 3600); // 1 giờ

// CẤM — public bucket cho ảnh trẻ
supabase.storage.from('public-photos').upload(...);
```

### 6. Không analytics tracking dữ liệu trẻ

```typescript
// CẤM
analytics.track('child_growth_logged', {
  childName: 'Bé Na',
  weight: 8.5,
  height: 70,
});

// ĐÚNG — chỉ aggregate, anonymous
analytics.track('growth_logged', {
  ageGroupMonths: '6-12',  // Không chính xác đến ngày
});
// Hoặc tốt nhất: KHÔNG track gì liên quan đến trẻ
```

### 7. Env variables

- Secrets lưu trong `.env`, KHÔNG commit lên git.
- `.env` phải có trong `.gitignore`.
- Supabase anon key OK để expose trong mobile app (RLS bảo vệ).
- Service role key TUYỆT ĐỐI không expose cho client.
