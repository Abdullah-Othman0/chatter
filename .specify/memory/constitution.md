<!--
SYNC IMPACT REPORT
Version change: [0.0.0] -> [1.0.0]
Modified principles: Initialized from User Input
Added sections: Language & runtime, Frontend laws, Backend laws, Database laws, Real-time laws, Design laws, Security laws, Code quality laws, AI integration laws
Removed sections: [PRINCIPLE_1_NAME] to [PRINCIPLE_5_NAME], [SECTION_2_NAME], [SECTION_3_NAME]
Templates requiring updates: (✅ updated / ⚠ pending)
- plan-template.md: ✅ updated (Technical Context & Constitution Check aligned with new laws)
- spec-template.md: ✅ verified (No changes needed)
- tasks-template.md: ✅ verified (No changes needed)
Follow-up TODOs: None
-->

# Nebula Constitution

## Core Principles

### Language & runtime
- TypeScript everywhere, strict mode on. No `any`, no `// @ts-ignore`.
- Node 20+. ESModules only, no CommonJS.
- All code must compile with zero errors before committing.

### Frontend laws
- React 18+ with functional components only. No class components, ever.
- Tailwind CSS only for styling. No inline style objects, no CSS modules, no styled-components, no external UI libraries (shadcn, MUI, etc.).
- State: React Query for all server state. Zustand for UI state only. No Redux, no Context for data fetching.
- Routing: React Router v6 with loader/action pattern.
- All components must be typed with explicit prop interfaces.
- No `useEffect` for data fetching — use React Query exclusively.

### Backend laws
- NestJS with decorators. No raw Express routes.
- Every endpoint must have a DTO with class-validator decorators.
- All DB access goes through the service layer — never query Prisma from a controller directly.
- JwtAuthGuard applied globally; only auth endpoints are @Public().
- Never trust client-sent user IDs — always derive from JWT via @CurrentUser() decorator.
- All AI responses must be fully saved to DB after streaming completes, never partially.

### Database laws
- Prisma is the only way to touch the database. No raw SQL except for pgvector similarity search.
- Every schema change must have a migration. No --force in production.
- Cursor-based pagination only (createdAt + id). No offset pagination.

### Real-time laws
- Socket.io for all real-time features. No polling.
- Typing indicators must be debounced 300ms and auto-cleared after 3s.
- Every Socket event must be typed with a shared interface.

### Design laws (non-negotiable)
- Galaxy theme: deep space background #05070f, always.
- Glassmorphism cards: bg white/5, backdrop-blur-[16px], border white/8. No solid-color cards.
- Font: Syne for display/headings, Inter for body. No other fonts.
- Accent color: violet-400 (#a78bfa). Secondary: indigo-400 (#818cf8).
- No light mode. Dark only.
- No gradients except the star field background.
- No third-party component libraries — build every UI component from scratch using Tailwind only.
- All animations via Framer Motion. No CSS keyframes for component transitions.
- Every interactive element must have a hover and focus state.
- Mobile-first responsive design on every screen.

### Security laws
- Passwords hashed with bcrypt (min 12 rounds). Never stored plain.
- JWT in httpOnly cookies only. Never localStorage, never a response body.
- All file uploads go to S3 via presigned URLs — the server never handles file bytes directly.
- User-supplied content (persona system prompts, messages) must be sanitized before storage.
- Rate limiting on all auth endpoints.

### Code quality laws
- No console.log in committed code. Use NestJS Logger.
- Every public service method must have a JSDoc comment.
- Folder structure must match the spec exactly — no improvising new directories.
- Environment variables accessed only through a validated config service, never process.env directly.
- No hardcoded strings for API URLs, bucket names, or model names — always from config.

### AI integration laws
- OpenAI streaming only — never wait for a full response.
- Persona system prompts are injected as the system message, always first in the messages array.
- AI context window: last 20 messages per conversation, no more.
- Never expose the system prompt content to the frontend.
- Model names come from config, not hardcoded strings.

## Governance

- All PRs/reviews must verify compliance with these laws.
- Amendments to this constitution require a version bump and rationale justification.

**Version**: 1.0.0 | **Ratified**: 2026-03-22 | **Last Amended**: 2026-03-22
