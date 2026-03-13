# Project Summary — Private Monorepo

> Cập nhật: 2026-03-13

## Trạng thái

| Project | Status | Frontend | Backend | Tests |
|---------|--------|----------|---------|-------|
| Travel Website | 🚧 Scaffolded | React 19 + shadcn/ui | Express + Prisma | Chưa viết |

## Travel Website — Domain Model

### Entities
- **Destination** — Điểm đến (region, province)
- **Tour** — Tour du lịch (price, duration, rating)
- **Itinerary** — Lịch trình theo ngày
- **Booking** — Đặt tour (booking code, status)
- **Review** — Đánh giá tour
- **ContactMessage** — Tin nhắn liên hệ
- **Page** — CMS tĩnh
- **AdminUser** — Quản trị viên

### API Endpoints
- `GET /api/tours` — Danh sách tour (filter: region, search, featured)
- `GET /api/tours/:slug` — Chi tiết tour + itinerary + reviews
- `POST /api/bookings` — Tạo booking
- `GET /api/bookings/:code` — Tra cứu booking
- `POST /api/contact` — Gửi liên hệ
- `POST /api/auth/login` — Admin login

### Frontend Pages
- `/` — Trang chủ (hero + featured tours)
- `/tours` — Danh sách tour (search + filter)
- `/tours/:id` — Chi tiết tour + booking
- `/about` — Giới thiệu
- `/contact` — Liên hệ

## TODO
- [ ] Viết Prisma seed data
- [ ] Kết nối frontend với API thật (thay mock data)
- [ ] Admin dashboard
- [ ] Image upload (MinIO hoặc local storage)
- [ ] SEO meta tags
- [ ] Deploy lên PC server
