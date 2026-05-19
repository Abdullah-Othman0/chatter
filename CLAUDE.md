# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Nebula** — a real-time chat app with AI personas, group conversations, and a galaxy glassmorphism UI. Monorepo with separate `backend/` and `frontend/` directories.

## Commands

### Backend (NestJS)
```bash
cd backend
npm run start:dev     # Dev server with file watching
npm run build         # Compile TypeScript
npm run lint          # ESLint with auto-fix
npm run test          # Unit tests (Jest)
npm run test:watch    # Jest watch mode
npm run test:cov      # Jest with coverage
npm run test:e2e      # E2E tests
npx prisma migrate dev        # Run DB migrations
npx prisma generate           # Regenerate Prisma client
npx prisma studio             # Open DB browser UI
```

### Frontend (Vite + React)
```bash
cd frontend
npm run dev           # Vite dev server
npm run build         # TypeScript check + Vite build
npm run lint          # ESLint check
npm run preview       # Preview production build
```

### Infrastructure
```bash
docker-compose up -d  # Start PostgreSQL (pgvector), Redis, MinIO
```

## Architecture

### Backend Modules (`backend/src/`)
- **`auth/`** — JWT (access + refresh tokens), Passport `jwt` strategy, login/register/refresh endpoints. Access token expires 1d, refresh token 7d stored in DB (`RefreshToken` table).
- **`users/`** — User profile endpoints.
- **`personas/`** — AI persona CRUD. Each persona has a `systemPrompt`, `model`, and `style`. Belongs to a user.
- **`conversations/`** — Conversation management. Types: `DIRECT`, `GROUP`, `AI_DIRECT`.
- **`messages/`** — Message storage and retrieval.
- **`chat/`** — WebSocket gateway (`ChatGateway`) + `ChatService`. Orchestrates real-time messaging and AI responses. Socket.io rooms are keyed by `conversationId`.
- **`ai/`** — OpenAI SDK wrapper with streaming. Configurable via `AI_PROVIDER` env var (`ollama` or `openai`). Streams tokens as `ai:stream:chunk` WebSocket events.
- **`prisma/`** — Global `PrismaService` singleton exported from `PrismaModule`. All modules that use Prisma must import `PrismaModule`.
- **`common/`** — Global exception filters, interceptors, decorators.

### Frontend Features (`frontend/src/`)
- **`features/auth/`** — LoginPage, RegisterPage.
- **`features/chat/`** — ChatLayout, Sidebar, ChatWindow, MessageBubble, MessageInput, CreateGroupModal, PersonaModal.
- **`components/ui/`** — Reusable UI: GlassCard, Button, Input, Avatar, Badge, Modal, EmojiPicker.
- **`hooks/useSocket.ts`** — Socket.io client connection and event handling.
- **`lib/axiosClient.ts`** — Axios instance with JWT Bearer interceptor and auto-refresh on 401.
- **`store/`** — Zustand global state (`useAppStore`).

### Data Flow
1. REST (Axios → `:3000`) for auth, CRUD operations — Bearer token via `Authorization` header.
2. WebSocket (socket.io → `:3000`) for real-time: `message:send`, `typing:start/stop`, `room:join` (client→server); `message:new`, `typing:status`, `ai:stream:chunk`, `ai:stream:done` (server→client).
3. AI messages: triggered by `ChatService`, context built from recent messages, streamed token-by-token via WebSocket, complete response saved to DB.

### Database (Prisma + SQLite dev / PostgreSQL prod)
Key models: `User`, `Persona`, `Conversation`, `Membership`, `Message`, `RefreshToken`.

`Membership` links a `Conversation` to either a `User` or a `Persona` (exactly one non-null). Has `alwaysRespond` flag for AI personas that reply to every message.

Enums (`ONLINE/AWAY/DND`, `DIRECT/GROUP/AI_DIRECT`, `OWNER/ADMIN/MEMBER`) are stored as plain strings (SQLite has no native enum support).

### Environment Variables (backend)
| Variable | Default | Purpose |
|---|---|---|
| `DATABASE_URL` | `file:./dev.db` | SQLite for dev; use postgres URL for prod |
| `JWT_SECRET` | `nebula-super-secret-key` | Must be overridden in prod |
| `AI_PROVIDER` | `ollama` | `ollama` or `openai` |
| `OLLAMA_BASE_URL` | `http://localhost:11434/v1` | Local Ollama endpoint |
| `OLLAMA_MODEL` | `llama3.2` | Default model for Ollama |
| `OPENAI_API_KEY` | `sk-TODO` | Required when `AI_PROVIDER=openai` |

Frontend API URL and socket URL are currently hardcoded to `http://localhost:3000` — these should be moved to `import.meta.env.VITE_API_URL`.

## Key Conventions

- Every NestJS module that injects `PrismaService` must include `PrismaModule` in its `@Module({ imports: [...] })`.
- WebSocket gateway is `ChatGateway` in `chat/chat.gateway.ts` — it handles both human and AI messages in the same `handleMessage` method.
- The product spec is in `INSRUCTIONS.md` at the project root — consult it for feature requirements, UI design language (galaxy glassmorphism: deep space background, frosted glass cards, violet/indigo accents), and implementation phases.
