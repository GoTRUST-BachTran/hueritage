# Private Monorepo — Agent System

> 10 Agents | 8 Rules | 5 Skills | 5 Workflows
> Solo developer — lean but complete

## Architecture

```
.agent/
├── README.md              ← Bạn đang đây
├── config.yaml            ← Cấu hình agents + projects
├── MULTI-AGENT.md         ← Agent system overview + diagrams
├── rules/                 ← 8 quy tắc bắt buộc
├── skills/                ← 5 kỹ năng kiểm tra
└── workflows/             ← 5 quy trình làm việc

.github/agents/            ← 10 agent definition files
AGENTS.md                  ← Agent routing map (file path + keyword)
```

## Projects

| Project | Path | Stack | Status |
|---------|------|-------|--------|
| Travel Website | `apps/travel/` | React 19 + Express + PostgreSQL + Docker | 🚧 Development |
| HaBaNa BabyCare | `apps/habana/` | React Native + Expo + Supabase | 🚧 Development |

## Pipeline

```
Travel:  @pm → @dev-travel → @qa → @devops → @docs
HaBaNa:  @pm → @dev-habana → @qa → @privacy → @devops → @docs
```

## Quick Reference

- **Agent details**: xem `MULTI-AGENT.md`
- **Agent routing**: xem `AGENTS.md` (root)
- **Rules**: xem `rules/` (8 files)
- **Skills**: xem `skills/` (5 directories)
- **Workflows**: xem `workflows/` (5 files)
- **Deployment**: xem `workflows/deploy.md`
