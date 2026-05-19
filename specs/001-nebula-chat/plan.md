# Implementation Plan: [FEATURE]

**Branch**: `[###-feature-name]` | **Date**: [DATE] | **Spec**: [link]
**Input**: Feature specification from `/specs/[###-feature-name]/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/plan-template.md` for the execution workflow.

## Summary

[Extract from feature spec: primary requirement + technical approach from research]

## Technical Context

<!--
  ACTION REQUIRED: Replace the content in this section with the technical details
  for the project. The structure here is presented in advisory capacity to guide
  the iteration process.
-->

**Language/Version**: TypeScript, Node 20+
**Primary Dependencies**: React 18+, Tailwind CSS, React Query, Zustand, React Router v6, NestJS, Socket.io
**Storage**: Prisma (Database)
**Testing**: [e.g., Jest, Supertest, Cypress or NEEDS CLARIFICATION]
**Target Platform**: Web
**Project Type**: web-service & web-app
**Performance Goals**: [domain-specific, e.g., 1000 req/s, 10k lines/sec, 60 fps or NEEDS CLARIFICATION]
**Constraints**: [domain-specific, e.g., <200ms p95, <100MB memory, offline-capable or NEEDS CLARIFICATION]
**Scale/Scope**: [domain-specific, e.g., 10k users, 1M LOC, 50 screens or NEEDS CLARIFICATION]

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [ ] All code is strictly TypeScript (no `any`, no `// @ts-ignore`).
- [ ] Frontend uses functional React components, Tailwind for styling, React Query/Zustand for state. NO UI component libraries.
- [ ] Backend is NestJS, uses DTOs/class-validators, no raw queries (Prisma only).
- [ ] Design adheres to Galaxy theme, dark mode only.
- [ ] Security standards met (bcrypt, HTTP-only JWTs, S3 for files).

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)
```text
backend/
├── src/
│   ├── auth/
│   ├── users/
│   ├── personas/
│   ├── conversations/
│   ├── messages/
│   ├── chat/
│   ├── ai/
│   └── common/
└── tests/

frontend/
├── src/
│   ├── app/
│   ├── features/
│   ├── components/
│   ├── hooks/
│   ├── lib/
│   └── store/
└── tests/
```

**Structure Decision**: Web application layout selected. The `frontend/` directory will contain the React Vite app, and the `backend/` directory will contain the NestJS server.
