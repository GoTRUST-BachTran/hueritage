# AGENTS.md — Private Monorepo

> 10 AI Agents | Travel Website + HaBaNa BabyCare
> Cập nhật: 2026-03-19

## File Path → Agent Routing

| Path Pattern | Agent | Fallback |
|-------------|-------|----------|
| `apps/travel/backend/**` | @dev-travel | @dba (nếu schema) |
| `apps/travel/frontend/**` | @dev-travel | @uiux (nếu UI) |
| `apps/travel/docker-compose.yml` | @devops | — |
| `apps/habana/apps/mobile/**` | @dev-habana | @uiux (nếu UI) |
| `apps/habana/packages/supabase/**` | @dba | @privacy (nếu RLS) |
| `apps/habana/apps/mobile/eas.json` | @devops | — |
| `.agent/rules/**` | @pm | — |
| `.agent/skills/**` | @pm | — |
| `.agent/workflows/**` | @pm | — |
| `docs/**` | @docs | — |

## Keyword → Agent Routing

| Keywords | Agent |
|----------|-------|
| plan, feature, backlog, kanban, roadmap | @pm |
| express, prisma, api, route, middleware | @dev-travel |
| react native, expo, supabase, nativewind, mobile | @dev-habana |
| test, vitest, jest, coverage, review | @qa |
| privacy, PII, PDPA, consent, children data | @privacy |
| UI, UX, design, layout, touch, accessibility | @uiux |
| schema, migration, table, query, RLS, database | @dba |
| docker, deploy, EAS, build, CI/CD, portainer | @devops |
| docs, documentation, sync, update docs | @docs |

## Pipeline

```
Travel:  @pm → @dev-travel → @qa → @devops → @docs
HaBaNa:  @pm → @dev-habana → @qa → @privacy → @devops → @docs
```

## Agent Definitions

### @private (Router)
- **File**: `.github/agents/private.md`
- **Role**: Nhận request → route tới agent phù hợp dựa trên file path + keywords

### @pm (Process Manager)
- **File**: `.github/agents/pm.md`
- **Role**: PM + Product Owner + Scrum Master + lightweight Architect
- **Dispatches**: @dev-travel, @dev-habana, @qa, @docs

### @dev-travel (Travel Developer)
- **File**: `.github/agents/dev-travel.md`
- **Role**: Full-stack Travel — Express + Prisma + React 19 + shadcn/ui
- **Dispatches**: @qa, @dba, @docs

### @dev-habana (HaBaNa Developer)
- **File**: `.github/agents/dev-habana.md`
- **Role**: HaBaNa mobile — React Native + Expo SDK 55 + Supabase + NativeWind
- **Dispatches**: @qa, @privacy, @dba, @docs

### @qa (Quality Assurance)
- **File**: `.github/agents/qa.md`
- **Role**: Testing (Vitest/Jest/Detox) + Code Review
- **Dispatches**: @devops, @docs

### @privacy (Privacy Specialist)
- **File**: `.github/agents/privacy.md`
- **Role**: Children's data privacy — PDPA Vietnam, App Store Kids, RLS enforcement
- **Dispatches**: —

### @uiux (UI/UX Designer)
- **File**: `.github/agents/uiux.md`
- **Role**: Mobile-first UI/UX — Vietnamese market, accessibility, design tokens
- **Dispatches**: —

### @dba (Database Specialist)
- **File**: `.github/agents/dba.md`
- **Role**: Prisma migrations (Travel) + Supabase migrations/RLS (HaBaNa)
- **Dispatches**: —

### @devops (DevOps Engineer)
- **File**: `.github/agents/devops.md`
- **Role**: Docker/Portainer (Travel) + EAS Build/Submit (HaBaNa)
- **Dispatches**: —

### @docs (Documentation Manager)
- **File**: `.github/agents/docs.md`
- **Role**: Sync documentation với code changes
- **Dispatches**: —

## Governance

```
.agent/
├── config.yaml              ← Agent configuration
├── MULTI-AGENT.md           ← Agent system overview
├── rules/                   ← 8 mandatory rules
│   ├── code-quality.md
│   ├── no-float-currency.md
│   ├── sensitive-data.md
│   ├── docs-sync.md
│   ├── children-data-privacy.md
│   ├── app-store-compliance.md
│   ├── supabase-rls.md
│   └── offline-first.md
├── skills/                  ← 5 verification skills
│   ├── supabase_rls_check/
│   ├── prisma_migration_check/
│   ├── expo_build_preflight/
│   ├── privacy_scan/
│   └── mobile_ux_review/
└── workflows/               ← 5 process workflows
    ├── feature-development.md
    ├── mobile-release.md
    ├── database-change.md
    ├── privacy-audit.md
    └── deploy.md
```
