# Code Quality Rules

## TypeScript
- Strict mode bật mặc định
- Không dùng `any` — dùng `unknown` hoặc generic
- Không dùng `as` type assertion trừ khi cần thiết

## Security
- **KHÔNG hardcode secrets** — chỉ dùng environment variables
- **KHÔNG commit .env** — chỉ commit .env.example
- Validate input tại API boundary bằng Zod
- Dùng Prisma ORM — KHÔNG viết raw SQL
- JWT cho admin authentication

## Database
- Prisma migrate cho schema changes
- Giá tiền (VND) lưu kiểu `Int` — KHÔNG dùng Float
- Dùng `cuid()` cho primary key

## Frontend
- React functional components + hooks
- TanStack Query cho server state
- Zustand cho client state
- shadcn/ui cho UI components
- Tailwind CSS cho styling

## Naming
- Files: kebab-case (`tour-detail.tsx`)
- Components: PascalCase (`TourDetail`)
- Variables/functions: camelCase
- Database tables: snake_case (Prisma handles this)
