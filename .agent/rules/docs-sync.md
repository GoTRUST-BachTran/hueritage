# Đồng bộ Documentation

> Áp dụng: Travel, HaBaNa

## Quy tắc

Documentation PHẢI khớp 100% với code. Docs sai còn tệ hơn không có docs.

## Bảng ánh xạ Code → Docs

### Travel (Express + Prisma + React)

| Code thay đổi | Docs cần cập nhật |
|---|---|
| `prisma/schema.prisma` | `README.md` (data model section), API docs |
| API routes (`routes/`) | API documentation, endpoint list |
| React components | Component docs (nếu có) |
| `.env.example` | README setup instructions |
| `package.json` (scripts) | README commands section |

### HaBaNa (React Native + Expo + Supabase)

| Code thay đổi | Docs cần cập nhật |
|---|---|
| Supabase migrations (`supabase/migrations/`) | `data-model.md`, schema docs |
| Supabase RLS policies | `data-model.md` (security section) |
| Screen components | Component/screen inventory |
| `app.json` / `eas.json` | Deployment docs |
| New features | Feature list trong README |

## Quy trình

### 1. Sau mỗi thay đổi code

Kiểm tra bảng ánh xạ ở trên → cập nhật docs tương ứng.

### 2. Cập nhật timestamp

Mỗi file docs phải có timestamp ở đầu file:

```markdown
> Cập nhật: 2026-03-19
```

### 3. Verify accuracy

- Tên bảng/cột trong docs PHẢI khớp với schema thực tế.
- API endpoints trong docs PHẢI khớp với routes thực tế.
- Enum values trong docs PHẢI khớp với code.
- Commands trong README PHẢI chạy được.

### 4. Test counts

Nếu thêm/xóa tests → cập nhật test count trong docs/README.

## Checklist trước khi merge

- [ ] Docs đã cập nhật theo bảng ánh xạ
- [ ] Timestamp đã cập nhật
- [ ] Không có thông tin outdated
- [ ] Commands trong README đã verify
