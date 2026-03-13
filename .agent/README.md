# Private Monorepo — Agent System

## Architecture

```
.agent/
├── README.md          ← Bạn đang đây
├── config.yaml        ← Cấu hình chung
├── rules/             ← Quy tắc bắt buộc
├── skills/            ← Kỹ năng kiểm tra
└── workflows/         ← Quy trình làm việc
```

## Projects

| Project | Path | Stack | Status |
|---------|------|-------|--------|
| Travel Website | `apps/travel/` | React 19 + Express + PostgreSQL | 🚧 Development |

## Deployment

- Self-hosted trên PC Windows
- Docker Compose cho toàn bộ stack
- Mạng GoTRUST (internal network)
- Portainer cho container management
