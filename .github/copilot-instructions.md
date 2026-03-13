# GitHub Copilot Instructions — Private Monorepo

> Workspace-level instructions cho GitHub Copilot khi làm việc trong monorepo Private.

## Ngôn ngữ giao tiếp

Luôn trả lời bằng **tiếng Việt**. User là người Việt Nam.

## Project Overview

Private Monorepo — tập hợp các dự án cá nhân. Server self-hosted trên PC riêng, kết nối qua mạng GoTRUST.

## Tech Stack

| Project | Frontend | Backend | Database |
|---------|----------|---------|----------|
| Travel Website | React 19 + TypeScript + Vite + shadcn/ui + Tailwind CSS | Node.js + Express + TypeScript | PostgreSQL 16 |

## Architecture

```
Private/
├── apps/
│   └── travel/           ← Website du lịch
│       ├── frontend/     ← React 19 + Vite + shadcn/ui
│       ├── backend/      ← Express + TypeScript API
│       └── docker-compose.yml
├── libs/
│   └── shared/           ← Shared utilities
├── docs/                 ← Tài liệu kiến trúc
├── .agent/               ← Agent system
└── .github/              ← Copilot config
```

## Deployment

- **Server**: Self-hosted PC (Windows), mạng GoTRUST
- **Stack**: Docker Compose (Nginx + API + Frontend + PostgreSQL)
- **Management**: Portainer cho container management
- **SSL**: Cloudflare Tunnel hoặc self-signed cert

## Coding Standards

### Frontend
- React 19 + TypeScript strict mode
- shadcn/ui components (Radix UI)
- Tailwind CSS cho styling
- TanStack Query cho data fetching
- Zustand cho state management
- Path alias: `@/*` → `src/*`

### Backend
- Express + TypeScript
- Prisma ORM cho database
- JWT authentication
- Zod cho validation
- Clean Architecture: Routes → Controllers → Services → Repositories

### Chung
- **KHÔNG hardcode secrets** — dùng environment variables
- **KHÔNG commit .env** — chỉ commit .env.example
- Vitest cho testing
- ESLint + Prettier cho code quality

## Commands

### Travel Frontend (`apps/travel/frontend/`)
```bash
npm run dev          # Vite dev server port 5173
npm run build        # Production build
npm run test         # Vitest
npm run lint         # ESLint
```

### Travel Backend (`apps/travel/backend/`)
```bash
npm run dev          # Express dev server port 3000
npm run build        # TypeScript compile
npm run test         # Vitest
npm run db:migrate   # Prisma migrate
npm run db:seed      # Seed data
```

### Docker
```bash
docker compose -f apps/travel/docker-compose.yml up -d     # Start all
docker compose -f apps/travel/docker-compose.yml down       # Stop all
```
