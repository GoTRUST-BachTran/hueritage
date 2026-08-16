# Phase 3: Feature Completion — AI Chat, Community, Notifications

## Overview

| Thuộc tính | Giá trị |
|------------|---------|
| Priority | P2 |
| Effort | 12h |
| Status | Pending |
| Blocker | GLM-4.7 API access (cho AI), Phase 2 (cho notifications) |

Hoàn thiện 3 features "engagement layer": AI chatbot, Community Q&A, và Push Notifications rules. Các features này tạo stickiness cho app.

## Key Insights

- AI Chat: Frontend UI done, backend dùng `getLocalResponse()` fallback — cần Edge Function proxy tới GLM-4.7
- Community: Service + hook done, screens partial — cần moderation + search
- Notifications: Push token registration done, notification rules chưa define

## Requirements

### Functional
- AI Chat: Gửi câu hỏi → nhận response từ GLM-4.7 (streaming)
- Community: List questions + search + filter + post + answer + vote
- Notifications: Push reminders cho vaccines, supplements, feeding schedule

### Non-functional
- AI response < 5s (streaming tokens)
- Community: Paginated (20 items/page)
- Push: Không quá 3 notifications/ngày

## Implementation Steps

### 1. AI Chat — Edge Function (4h)
- [ ] Create Supabase Edge Function `ai-chat`
  ```typescript
  // supabase/functions/ai-chat/index.ts
  // Receive: { sessionId, message, childContext }
  // Call GLM-4.7 API with streaming
  // Save assistant message to ai_chat_messages
  // Return streamed response
  ```
- [ ] Proxy pattern: Client → Edge Function → GLM-4.7 (API key stays server-side)
- [ ] Context injection: Child age, recent health data, feeding patterns
- [ ] System prompt:
  ```
  Bạn là HaBa, trợ lý AI chăm sóc bé. Chỉ trả lời về:
  - Sức khỏe trẻ em 0-36 tháng
  - Dinh dưỡng, ăn dặm
  - Giấc ngủ, phát triển
  - Tiêm chủng theo lịch BYT
  Luôn nhắc: "Tham khảo bác sĩ cho trường hợp cụ thể"
  ```
- [ ] Update `hooks/useAiChat.ts`: Replace `getLocalResponse()` với Edge Function call
- [ ] Streaming UI: Show typing indicator → stream tokens → complete
- [ ] Fallback: Nếu API fail → show local response (đã có)

### 2. AI Chat — UI Polish (2h)
- [ ] Chat bubble UI: User (right, primary color) + AI (left, surface color)
- [ ] Typing indicator animation (3 bouncing dots)
- [ ] Markdown rendering trong AI responses (bold, bullets, links)
- [ ] Session list: Title, last message preview, timestamp
- [ ] Delete session: Swipe-to-delete
- [ ] New chat FAB button

### 3. Community — Feature Completion (3h)
- [ ] `app/(tabs)/more/community.tsx`:
  - Filter tabs: Tất cả | Mới nhất | Nhiều vote | Bookmarks
  - Search bar (full-text search client-side MVP)
  - Question card: Title, body preview, tags, vote count, answer count
  - Pull-to-refresh + infinite scroll
- [ ] `app/(tabs)/more/ask-question.tsx`:
  - Title + body (TextInput multiline)
  - Tags selector (ăn dặm, ngủ, sức khỏe, tiêm chủng, v.v.)
  - Optional: child age context
  - Submit → navigate to detail
- [ ] `app/(tabs)/more/question-detail.tsx`:
  - Question full view
  - Answer list sorted by votes
  - Upvote/downvote per answer
  - Add answer (TextInput)
  - Bookmark toggle
- [ ] Moderation: RLS policy — chỉ owner có thể delete question/answer của mình

### 4. Push Notifications — Rules Engine (3h)
- [ ] Define notification rules:
  ```
  VACCINE_REMINDER: 3 ngày trước scheduled_date
  SUPPLEMENT_DAILY: Mỗi sáng 8:00 AM (nếu có active supplements)
  FEEDING_REMINDER: Nếu > 4h không có feeding log
  SLEEP_REMINDER: Nếu bé thức > 3h (cho < 6 tháng)
  CHECKLIST_MORNING: 7:00 AM — "Xem checklist hôm nay"
  MILESTONE_UPCOMING: Khi bé đạt tháng tuổi mới
  ```
- [ ] Supabase Edge Function `send-notifications` (cron job)
  - Query users with active children
  - Check rules against current data
  - Send via Expo Push API
- [ ] `notification_settings` table: Toggle per rule type
- [ ] UI: Settings screen toggle switches cho mỗi loại notification
- [ ] Deep linking: Tap notification → navigate to relevant screen

## Success Criteria

- [ ] AI Chat: Hỏi về ăn dặm → nhận response < 5s
- [ ] AI Chat: Fallback hoạt động khi API unavailable
- [ ] Community: Post question → appear in list → answer → vote
- [ ] Notifications: Vaccine reminder push đúng 3 ngày trước
- [ ] Settings: Toggle notification types hoạt động

## Risk Assessment

| Risk | Impact | Mitigation |
|------|--------|------------|
| GLM-4.7 API unavailable | High | Local fallback responses (đã có) |
| Push notification delivery rate | Medium | Expo Push API reliable, monitor delivery |
| Community spam | Medium | Rate limit: max 3 questions/day, report button |
| AI hallucination medical advice | Critical | Disclaimer mọi response + restrict topics |

## Security Considerations

- GLM-4.7 API key CHỈỞ trong Edge Function (server-side), KHÔNG expose to client
- Community: RLS enforce author_id, chỉ delete/edit own content
- AI Chat: Không log PHI (Personal Health Information) — chỉ log metadata

## Next Steps

→ Phase 4: Testing
