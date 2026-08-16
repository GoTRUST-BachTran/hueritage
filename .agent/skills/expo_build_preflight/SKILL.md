# Skill: Expo Build Preflight

## Mục đích

Checklist kiểm tra trước khi chạy EAS build, đảm bảo app sẵn sàng cho TestFlight/App Store/Play Store. Tránh build lỗi tốn thời gian và credit EAS.

## Khi nào chạy

- Trước mỗi lần chạy `eas build`
- Trước khi submit lên store
- Sau khi thay đổi native dependencies

## Các bước thực hiện

### 1. Kiểm tra version đã bump

```bash
# Đọc version hiện tại từ app.json
node -e "const a = require('./app.json'); console.log('version:', a.expo.version, 'buildNumber:', a.expo.ios?.buildNumber, 'versionCode:', a.expo.android?.versionCode)"

# So sánh với version trên store (nếu đã publish)
# iOS build number PHẢI tăng mỗi lần submit TestFlight
# Android versionCode PHẢI tăng mỗi lần submit Play Store
```

**Quy tắc:**
- `version`: Semantic versioning (1.0.0 → 1.0.1 cho patch, 1.1.0 cho feature)
- `ios.buildNumber`: Tăng monotonic (string, ví dụ "1", "2", "3")
- `android.versionCode`: Tăng monotonic (number)

### 2. Xoá console.log trong production code

```bash
# Tìm console.log/warn/error còn sót (trừ error handlers hợp lệ)
grep -rn "console\.\(log\|warn\|debug\|info\)" \
  --include="*.ts" --include="*.tsx" \
  --exclude-dir=node_modules --exclude-dir=.expo \
  --exclude-dir=__tests__ --exclude-dir=__mocks__ \
  --exclude="*.test.*" --exclude="*.spec.*" \
  .

# Số lượng cho phép: 0 cho console.log, console.warn chỉ trong error handlers
```

### 3. Kiểm tra biến môi trường

```bash
# Liệt kê biến môi trường được dùng trong code
grep -rn "process\.env\.\|Constants\.expoConfig\|EAS_\|EXPO_PUBLIC_" \
  --include="*.ts" --include="*.tsx" \
  --exclude-dir=node_modules --exclude-dir=.expo \
  .

# Kiểm tra EAS secrets đã set (cần login EAS trước)
eas secret:list

# Verify .env.production có đủ biến
cat .env.production 2>/dev/null || echo "CẢNH BÁO: Thiếu .env.production"
```

**Biến bắt buộc cho HaBaNa:**
- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`

### 4. Kiểm tra bundle size

```bash
# Export bundle để kiểm tra size
npx expo export --platform ios --output-dir dist-check 2>/dev/null

# Kiểm tra size
du -sh dist-check/ 2>/dev/null
find dist-check -name "*.js" -exec ls -lh {} \; 2>/dev/null

# Dọn dẹp
rm -rf dist-check

# Giới hạn: JS bundle nên < 5MB, tổng assets < 50MB
```

### 5. Kiểm tra Privacy Policy URL

```bash
# Verify privacy policy URL trong app.json
node -e "
const a = require('./app.json');
const url = a.expo.ios?.privacyManifests || a.expo.plugins;
console.log('Privacy URL cần kiểm tra trong App Store Connect');
console.log('infoPlist:', JSON.stringify(a.expo.ios?.infoPlist, null, 2));
"

# QUAN TRỌNG cho app trẻ em:
# - PHẢI có Privacy Policy URL
# - PHẢI khai báo data collection cho COPPA compliance
# - URL phải accessible (không 404)
```

### 6. Kiểm tra EAS profile config

```bash
# Đọc eas.json
cat eas.json | python3 -m json.tool 2>/dev/null || cat eas.json

# Verify:
# - development profile: developmentClient = true, distribution = internal
# - preview profile: distribution = internal (TestFlight)
# - production profile: autoIncrement = true (nếu dùng)
```

### 7. Kiểm tra native dependencies tương thích

```bash
# Chạy doctor để tìm incompatible packages
npx expo-doctor

# Kiểm tra native modules cần config plugin
npx expo config --type introspect 2>/dev/null | head -50

# Verify Podfile.lock up-to-date (iOS)
# Nếu có ios/ folder:
ls ios/Podfile.lock 2>/dev/null && echo "Podfile.lock exists" || echo "Managed workflow - OK"
```

### 8. Kiểm tra assets và splash screen

```bash
# Verify icon và splash tồn tại
node -e "
const a = require('./app.json');
const fs = require('fs');
const check = (label, path) => {
  if (!path) return console.log('THIẾU:', label);
  console.log(fs.existsSync(path) ? 'OK:' : 'LỖI:', label, path);
};
check('icon', a.expo.icon);
check('splash', a.expo.splash?.image);
check('adaptive icon', a.expo.android?.adaptiveIcon?.foregroundImage);
"
```

## Tiêu chí đạt

- [ ] Version và buildNumber/versionCode đã tăng so với bản trước
- [ ] 0 `console.log` trong production code (trừ error handlers)
- [ ] Tất cả biến môi trường đã set trên EAS
- [ ] JS bundle size < 5MB
- [ ] Privacy Policy URL hợp lệ và accessible
- [ ] eas.json profiles cấu hình đúng
- [ ] `npx expo-doctor` không có lỗi critical
- [ ] Icon và splash screen assets tồn tại
