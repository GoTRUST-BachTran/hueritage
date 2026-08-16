# Phase 6: Production Deploy — TestFlight + Play Store

## Overview

| Thuộc tính | Giá trị |
|------------|---------|
| Priority | P1 |
| Effort | 16h |
| Status | Pending |
| Blocker | Phase 4-5 (tests pass, CI/CD working), Apple + Google accounts |

Submit app lên TestFlight (iOS) và Internal Testing (Android). Chuẩn bị store listing, screenshots, privacy policy, terms of service. Go-live sau TestFlight feedback.

## Requirements

### Store Prerequisites
- Apple Developer Account ($99/year)
- Google Play Console ($25 one-time)
- App Store Connect app created
- Google Play Console app created

### App Store Requirements
- App icon (1024×1024)
- Screenshots (iPhone 6.7", 6.5", 5.5"; iPad 12.9")
- App description (Vietnamese + English)
- Privacy policy URL
- Terms of service URL
- Age rating: 4+ (no user-generated content restriction needed)
- Categories: Health & Fitness, Parenting

### Google Play Requirements
- Hi-res icon (512×512)
- Feature graphic (1024×500)
- Screenshots (phone + tablet)
- Short description (80 chars): "Đồng hành cùng bé 0-36 tháng"
- Full description (4000 chars)
- Privacy policy URL
- Content rating questionnaire
- Data safety section

## Implementation Steps

### 1. Store Assets Preparation (3h)
- [ ] App icon finalize: 1024×1024 PNG (no alpha)
- [ ] Screenshots generation:
  - Home screen (summary view)
  - Tracker (feeding log)
  - Growth chart
  - Vaccine schedule
  - AI Chat
  - Frames: Mockup device frames with Vietnamese captions
- [ ] Feature graphic (Play Store): 1024×500, branding
- [ ] Promotional text: "HaBaNa — Ứng dụng chăm sóc bé 0-36 tháng #1 cho phụ huynh Việt Nam"

### 2. Legal Documents (2h)
- [ ] Privacy Policy (`https://habana.app/privacy`):
  - Data collected: Phone number, child info (DOB, gender, measurements)
  - Data stored: Supabase (encrypted at rest)
  - Data sharing: Không share với bên thứ 3
  - User rights: Xoá account → xoá tất cả data
  - COPPA compliance (children's data)
- [ ] Terms of Service (`https://habana.app/terms`):
  - App dùng cho mục đích tham khảo, không thay thế tư vấn y khoa
  - AI responses disclaimer
  - Community guidelines
- [ ] Host on simple landing page (GitHub Pages hoặc Vercel)

### 3. App Configuration (2h)
- [ ] Version bump: `1.0.0` → `1.0.0` (build number 1)
- [ ] Bundle ID confirm: `com.habana.babycare` (iOS + Android)
- [ ] app.json updates:
  ```json
  {
    "expo": {
      "version": "1.0.0",
      "ios": {
        "buildNumber": "1",
        "infoPlist": {
          "NSCameraUsageDescription": "HaBaNa cần camera để chụp ảnh bé",
          "NSPhotoLibraryUsageDescription": "HaBaNa cần truy cập ảnh để chọn ảnh bé"
        }
      },
      "android": {
        "versionCode": 1,
        "permissions": ["CAMERA", "READ_EXTERNAL_STORAGE", "NOTIFICATIONS"]
      }
    }
  }
  ```
- [ ] EAS submit config:
  ```json
  {
    "submit": {
      "production": {
        "ios": {
          "appleId": "xxx@xxx.com",
          "ascAppId": "xxxxxxxxxx",
          "appleTeamId": "XXXXXXXXXX"
        },
        "android": {
          "serviceAccountKeyPath": "./google-services.json",
          "track": "internal"
        }
      }
    }
  }
  ```

### 4. TestFlight (iOS) (3h)
- [ ] Create app on App Store Connect
- [ ] EAS build: `eas build --platform ios --profile production`
- [ ] EAS submit: `eas submit --platform ios`
- [ ] TestFlight:
  - Internal testing (team): Immediately available
  - External testing: Needs Apple review (~24-48h)
  - Add test notes: Version changes, known issues
- [ ] Test on real device via TestFlight
- [ ] Fix any issues found during TestFlight

### 5. Google Play Internal Testing (3h)
- [ ] Create app on Google Play Console
- [ ] Upload signing key (EAS manages App Signing)
- [ ] EAS build: `eas build --platform android --profile production`
- [ ] EAS submit: `eas submit --platform android`
- [ ] Internal testing track:
  - Add tester emails
  - Share opt-in link
- [ ] Test on real Android device
- [ ] Data safety questionnaire:
  - Personal info: Phone number (collected)
  - Health info: Child measurements (collected)
  - Data encrypted in transit: Yes
  - Data deletable: Yes (account deletion)

### 6. Pre-Launch Checklist (2h)
- [ ] **Performance**: Cold start < 3s trên mid-range device
- [ ] **Crash rate**: < 1% (Sentry baseline)
- [ ] **Memory**: No leak sau 30 phút sử dụng
- [ ] **Offline**: App hoạt động cơ bản khi offline
- [ ] **Deep links**: Notification tap → đúng screen
- [ ] **Auth**: Login/logout/re-login flow smooth
- [ ] **Data**: Seed data (vaccines, supplements, milestones) load correctly
- [ ] **i18n**: Tất cả text tiếng Việt, không sót English
- [ ] **Legal**: Privacy policy + ToS accessible từ app settings

### 7. Production Go-Live (1h)
- [ ] Promote internal → production (Google Play)
- [ ] Submit for App Store review
- [ ] Monitor Sentry for first 24h
- [ ] OTA update ready nếu cần hotfix
- [ ] Announcement: Social media / community

## Success Criteria

- [ ] App available on TestFlight cho iOS testers
- [ ] App available on Internal Testing cho Android testers
- [ ] No crash in first 100 sessions
- [ ] App Store review approved (typically 1-3 days)
- [ ] OTA update mechanism verified working

## Risk Assessment

| Risk | Impact | Mitigation |
|------|--------|------------|
| App Store rejection | High | Review guidelines trước, common reasons: missing privacy policy, health claims |
| Google Play rejection | Medium | Data safety section phải accurate |
| Signing key lost | Critical | EAS manages keys, backup to secure storage |
| OTA update breaks app | High | Test on preview channel trước, rollback plan |

## Post-Launch Plan

1. **Week 1**: Monitor crashes, fix critical bugs via OTA
2. **Week 2**: Collect user feedback, prioritize fixes
3. **Week 3-4**: V1.1 — Address top 5 feedback items
4. **Month 2**: V1.2 — Realtime sync, enhanced AI, new content
5. **Month 3**: V2.0 — WatermelonDB migration (nếu scale > 1000 users)
