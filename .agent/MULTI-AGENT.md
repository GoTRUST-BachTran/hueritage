# Multi-Agent System — Private Monorepo

> 10 AI Agents cho solo developer | Travel + HaBaNa
> Cập nhật: 2026-03-19

## Agent Map

```
                    ┌─────────────┐
                    │  @private   │  ← Smart Router
                    │  (Tier 0)   │
                    └──────┬──────┘
                           │
              ┌────────────┴────────────┐
              │                         │
        ┌─────┴─────┐                   │
        │    @pm     │  ← Process       │
        │  (Tier 1)  │    PM+PO+SM+Arch │
        └─────┬──────┘                  │
              │                         │
     ┌────────┴────────┐               │
     │                 │               │
┌────┴─────┐    ┌──────┴─────┐        │
│@dev-travel│   │@dev-habana │ ← Dev  │
│ (Tier 2)  │   │  (Tier 2)  │        │
└────┬──────┘   └──────┬─────┘        │
     │                 │               │
     └────────┬────────┘               │
              │                        │
     ┌────────┴────────────────────────┘
     │
┌────┴────┐ ┌────────┐ ┌──────┐ ┌───────┐ ┌──────┐ ┌──────┐
│  @qa    │ │@privacy│ │@uiux │ │ @dba  │ │@devops│ │@docs │
│(Tier 3) │ │(Tier 3)│ │(T.3) │ │(T.3)  │ │(T.3) │ │(T.3) │
└─────────┘ └────────┘ └──────┘ └───────┘ └──────┘ └──────┘
                              Specialist Layer
```

## Agent Registry

| # | Agent | Tier | Role | Projects |
|---|-------|------|------|----------|
| 1 | @private | 0 - Router | Phân luồng request | All |
| 2 | @pm | 1 - Process | PM + Product + Scrum + Architect | All |
| 3 | @dev-travel | 2 - Dev | Full-stack Travel | Travel |
| 4 | @dev-habana | 2 - Dev | Mobile HaBaNa | HaBaNa |
| 5 | @qa | 3 - Specialist | Testing + Code Review | All |
| 6 | @privacy | 3 - Specialist | Children's Data Privacy | HaBaNa |
| 7 | @uiux | 3 - Specialist | Mobile-first UI/UX | All |
| 8 | @dba | 3 - Specialist | Database (Prisma + Supabase) | All |
| 9 | @devops | 3 - Specialist | Docker + EAS Build | All |
| 10 | @docs | 3 - Specialist | Documentation Sync | All |

## Feature Pipeline

### Travel Website
```
@pm → @dev-travel → @qa → @devops → @docs
 │        │          │       │        │
 │        │          │       │        └─ Sync docs với code
 │        │          │       └─ Docker build + deploy
 │        │          └─ Test + code review
 │        └─ Implement (Express + React)
 └─ Plan + design + requirements
```

### HaBaNa BabyCare
```
@pm → @dev-habana → @qa → @privacy → @devops → @docs
 │        │          │       │          │        │
 │        │          │       │          │        └─ Sync docs
 │        │          │       │          └─ EAS build + submit
 │        │          │       └─ Privacy audit (PDPA, RLS)
 │        │          └─ Test + code review
 │        └─ Implement (RN + Expo + Supabase)
 └─ Plan + design + requirements
```

## Khi nào dùng agent nào?

| Tình huống | Agent |
|-----------|-------|
| Lên kế hoạch feature mới | @pm |
| Viết code Travel | @dev-travel |
| Viết code HaBaNa | @dev-habana |
| Chạy test, review code | @qa |
| Kiểm tra privacy, PII, RLS | @privacy |
| Review UI/UX mobile | @uiux |
| Schema, migration, query | @dba |
| Build, deploy, CI/CD | @devops |
| Cập nhật documentation | @docs |

## Rules & Skills

### Rules (8 rules)
| Rule | Áp dụng |
|------|---------|
| code-quality | All |
| no-float-currency | All |
| sensitive-data | All |
| docs-sync | All |
| children-data-privacy | HaBaNa |
| app-store-compliance | HaBaNa |
| supabase-rls | HaBaNa |
| offline-first | HaBaNa |

### Skills (5 skills)
| Skill | Agent sử dụng |
|-------|---------------|
| supabase_rls_check | @dba, @privacy |
| prisma_migration_check | @dba |
| expo_build_preflight | @devops |
| privacy_scan | @privacy, @qa |
| mobile_ux_review | @uiux |

### Workflows (5 workflows)
| Workflow | Trigger |
|----------|---------|
| feature-development | Bắt đầu feature mới |
| mobile-release | Release HaBaNa lên stores |
| database-change | Thay đổi schema |
| privacy-audit | Trước mỗi release HaBaNa |
| deploy | Deploy Travel lên PC server |

## Solo Developer Notes

- **Không cần approval gates** — self-review thay cho team review
- **Kanban thay Sprint** — linh hoạt hơn cho 1 người
- **@pm gộp nhiều role** — PM + Product + Scrum + lightweight Architect
- **@qa bao gồm code review** — thay cho @techlead riêng
- **@privacy chuyên biệt** — vì HaBaNa xử lý dữ liệu trẻ em
