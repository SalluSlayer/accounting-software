# Accounting Software

India-first finance, accounting, inventory, and GST-ready SaaS scaffolded from `Plan/v1.md`.

## Stack

- Monorepo: `pnpm@10.33.0`
- Runtime target: `Node.js 25.9.0`
- Web: Next.js App Router + MUI + TanStack Form
- API: NestJS + TypeScript
- AI service: FastAPI
- Database target: PostgreSQL

## Workspace layout

- `apps/web`: product shell, design system foundation, and dashboard entry
- `apps/api`: core system-of-record service for auth, accounting, and company modules
- `apps/ai`: light-assist FastAPI service for smart defaults and validation hints
- `packages/domain`: shared business vocabulary and v1 scope metadata

## Getting started

1. Use Node `25.9.0`.
2. Use `pnpm.cmd` on Windows PowerShell if the `pnpm` shim is blocked by execution policy.
3. If your global Node is not `25.9.0`, use `scripts\pnpm-local.cmd` to run `pnpm` through the workspace-local Node runtime.
4. Copy `.env.example` to `.env`.
5. Install dependencies with `scripts\pnpm-local.cmd install` or `pnpm.cmd install`.
6. Generate the Prisma client with `scripts\pnpm-local.cmd --filter @accounting-software/api run prisma:generate`.
7. Push the PostgreSQL schema with `scripts\pnpm-local.cmd --filter @accounting-software/api run prisma:push`.
8. Run the frontend with `scripts\pnpm-local.cmd --filter @accounting-software/web dev`.
9. Run the API with `scripts\pnpm-local.cmd --filter @accounting-software/api dev`.
10. Run the AI service with `python -m uvicorn app.main:app --reload --app-dir apps/ai`.

## Current backend scope

- PostgreSQL persistence via Prisma for users, companies, memberships, fiscal years, accounts, audit events, sessions, and invite tokens
- Email/password auth with JWT access tokens and persisted refresh-token-backed sessions
- Invite-based onboarding for additional business users
- RBAC guards for `Owner/Admin`, `Accountant`, and `Operator`
