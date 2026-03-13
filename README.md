# Private Monorepo

> Monorepo cho các dự án cá nhân. Server self-hosted trên PC riêng, mạng GoTRUST.

## Projects

| Project | Status | Stack | Path |
|---------|--------|-------|------|
| **Travel Website** | 🚧 Development | React 19 + Express + PostgreSQL | `apps/travel/` |

## Architecture

```
Private/
├── apps/
│   └── travel/              ← Website du lịch
│       ├── frontend/        ← React 19 + Vite + shadcn/ui + Tailwind
│       ├── backend/         ← Express + TypeScript + Prisma
│       └── docker-compose.yml
├── libs/
│   └── shared/              ← Shared utilities (future)
├── docs/                    ← Tài liệu
├── .agent/                  ← Agent system
├── .github/                 ← Copilot instructions
├── nx.json                  ← Nx config
└── package.json             ← Root
```

## Quick Start

```bash
# Dev mode
cd apps/travel
docker compose up -d postgres          # Start DB
cd backend && npm install && npm run dev    # API on :3000
cd frontend && npm install && npm run dev   # Web on :5173

# Production (on Windows PC)
cd apps/travel
docker compose up -d --build            # All-in-one on :80
```

## Deployment

- **Server**: PC Windows, mạng GoTRUST
- **Container**: Docker Compose (Nginx + API + PostgreSQL)
- **Management**: Portainer (optional)

## Changelog

- **2026-03-13**: Khởi tạo project — scaffold frontend (React 19) + backend (Express) + Docker Compose
