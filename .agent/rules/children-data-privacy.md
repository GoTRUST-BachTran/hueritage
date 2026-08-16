# Bảo vệ dữ liệu trẻ em

> Ap dụng: HaBaNa (React Native + Supabase)

## Quy định pháp lý

- **Nghị định 13/2023/NĐ-CP (PDPA Vietnam)**: Dữ liệu trẻ em dưới 16 tuổi là dữ liệu nhạy cảm, BẮT BUỘC có sự đồng ý của cha/mẹ/người giám hộ trước khi thu thập.
- Dữ liệu sức khỏe (health records, vaccine, cân nặng, chiều cao) thuộc danh mục **dữ liệu nhạy cảm** — cần mức bảo vệ cao nhất.
- Người dùng có **quyền xóa** toàn bộ dữ liệu trẻ em bất cứ lúc nào.

## Quy tắc BẮT BUỘC

### 1. Không bao giờ log PII của trẻ

Các trường TUYỆT ĐỐI không được xuất hiện trong logs, error messages, analytics:

- Tên trẻ (`child_name`, `baby_name`)
- Ngày sinh (`date_of_birth`, `dob`)
- Ảnh trẻ (`photo_url`, `avatar`)
- Dữ liệu sức khỏe (`weight`, `height`, `health_records`)
- Lịch tiêm chủng (`vaccine_records`)
- Ghi chú y tế (`medical_notes`)

```typescript
// SAI
console.log(`Đã lưu dữ liệu cho bé ${child.name}, sinh ${child.dob}`);
logger.error(`Lỗi cập nhật vaccine cho ${child.name}`);

// ĐÚNG
console.log(`Đã lưu dữ liệu cho child_id=${child.id}`);
logger.error(`Lỗi cập nhật vaccine cho child_id=${child.id}`);
```

### 2. RLS bắt buộc trên Supabase

MỌI bảng chứa dữ liệu trẻ em PHẢI có Row Level Security (RLS) enabled. Dữ liệu trẻ chỉ được truy cập bởi cha/mẹ hoặc thành viên gia đình được ủy quyền.

```sql
-- Mọi query liên quan đến trẻ phải đi qua RLS policy
-- Xem chi tiết tại: supabase-rls.md
```

### 3. Quyền xóa dữ liệu

- Cung cấp chức năng **xóa toàn bộ dữ liệu trẻ** (hard delete hoặc anonymize).
- Bao gồm: profiles, health records, photos (Storage), growth data, vaccine records.
- Cascade delete phải xóa sạch, không để orphan records.

### 4. Thu thập tối thiểu

- Chỉ thu thập dữ liệu CẦN THIẾT cho chức năng app.
- Không thu thập location, device ID, contacts của trẻ.
- Không chia sẻ dữ liệu trẻ với bên thứ ba.
