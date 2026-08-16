---
title: Child Data Privacy & Security
impact: CRITICAL
impactDescription: Legal compliance — child data requires extra protection
tags: privacy, security, rls, children, data-protection
---

## Child Data Privacy Rules

Dữ liệu trẻ em là dữ liệu nhạy cảm. Mọi tính năng PHẢI tuân thủ các quy tắc sau.

### Row Level Security (RLS)

```
RULE 1: Mọi table chứa child data PHẢI có RLS enabled
RULE 2: Access path: auth.uid() → profiles → family_members → family_id → children → data
RULE 3: KHÔNG BAO GIỜ expose child data qua public API không xác thực
RULE 4: Service role key CHỈ dùng trong Edge Functions server-side
```

### RLS Policy Pattern

```sql
-- Template cho mọi child-related table
CREATE POLICY "family_access" ON {table_name}
FOR ALL
USING (
  child_id IN (
    SELECT c.id FROM children c
    JOIN family_members fm ON fm.family_id = c.family_id
    WHERE fm.profile_id = auth.uid()
  )
);
```

### Data Storage Rules

```
1. Ảnh bé: Supabase Storage bucket (private, RLS)
   - KHÔNG lưu ảnh trong public bucket
   - Signed URL với expiry cho hiển thị

2. Health data: Supabase PostgreSQL (RLS protected)
   - Vaccination records, growth data, medicine logs
   - KHÔNG cache health data trên device lâu dài nếu không encrypt

3. AI Chat: Encrypt sensitive context
   - KHÔNG gửi raw child name/photo tới AI API
   - Dùng anonymized context: "bé trai, 8 tháng, 7.5kg"

4. Analytics: KHÔNG track child PII
   - OK: event count, feature usage, screen time
   - NOT OK: child name, DOB, health metrics trong analytics
```

### Secure Storage

```typescript
// Sensitive data → SecureStore (encrypted)
import * as SecureStore from 'expo-secure-store';

// Tokens, PIN
await SecureStore.setItemAsync('refresh_token', token);
await SecureStore.setItemAsync('user_pin', hashedPin);

// Non-sensitive preferences → AsyncStorage
import AsyncStorage from '@react-native-async-storage/async-storage';

await AsyncStorage.setItem('theme', 'light');
await AsyncStorage.setItem('onboarding_complete', 'true');
```

### Data Deletion

```
Khi phụ huynh xóa tài khoản:
1. Xóa toàn bộ child data (CASCADE)
2. Xóa ảnh trong Storage bucket
3. Xóa AI chat history
4. Giữ anonymized analytics (nếu có consent)
5. Thời gian xử lý: tối đa 30 ngày
```

### Family Sharing

```
- Owner có full access (CRUD)
- Co-parent có full access (CRUD)
- Grandparent có read access + limited write (feeding logs, etc.)
- Invite code expire sau 24h
- Revoke access = xóa family_member row → RLS tự block
```

### Rules

1. **KHÔNG BAO GIỜ** log child PII (tên, ảnh, health data) ra console/analytics
2. **Mọi API call** phải qua authenticated Supabase client
3. **Ảnh bé** phải dùng private bucket + signed URL
4. **AI features** dùng anonymized context
5. **Data export** phải verify ownership trước khi cho download
6. **Account deletion** cascade xóa tất cả child data
