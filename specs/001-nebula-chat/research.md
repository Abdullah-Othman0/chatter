# Phase 0: Research & Architecture Decisions

This document consolidates the technical decisions derived directly from the explicit project constraints and the Nebula constitution. There were no "NEEDS CLARIFICATION" items from the initial specification, as the architecture was strictly defined.

## Technical Decisions

### Frontend Framework
- **Decision**: React 18 + Vite
- **Rationale**: Mandated by project constitution. Provides a fast, modern build system (Vite) and functional component constraints (React 18).

### Styling & Animation
- **Decision**: Tailwind CSS + Framer Motion
- **Rationale**: Mandated by project constitution. Enforces the visual design system (Galaxy theme, glassmorphism) without relying on heavy or rigid UI component libraries. Framer Motion provides the necessary micro-interactions safely without CSS keyframes.

### State Management
- **Decision**: React Query + Zustand
- **Rationale**: React Query handles all async server state (caching, deduping), specifically required for paginated REST endpoints. Zustand handles localized UI state (sidebar toggles, active conversation). Redux and Context API were explicitly forbidden.

### Backend Framework
- **Decision**: NestJS
- **Rationale**: Mandated by project constitution. Provides robust decorators, dependency injection, and structure.

### Database & ORM
- **Decision**: PostgreSQL + Prisma + pgvector
- **Rationale**: Required for rigid schema management (Prisma migrations) and future AI embedding capabilities (pgvector). Prohibits raw SQL queries outside of similarity searches.

### Real-Time Infrastructure
- **Decision**: Socket.io (NestJS Gateway -> React Client)
- **Rationale**: Built-in support within NestJS. Needed for real-time messaging, typing indicators, and streaming AI tokens.

### Background Jobs
- **Decision**: Bull + Redis
- **Rationale**: Explicitly mandated to handle off-thread offline processes, presumably for retrying failed AI tasks or cleanup jobs.

### AI Integration
- **Decision**: OpenAI API (GPT-4o) with strict streaming
- **Rationale**: Core product requirement. Must use real-time streamed responses over WebSocket to create a fluid user experience.

### Deployment & Infrastructure
- **Decision**: Docker Compose for development, Railway for production
- **Rationale**: Specified directly by user. Docker Compose ensures parity for Redis and PostgreSQL locally. AWS S3 handles file storage via presigned URLs.
