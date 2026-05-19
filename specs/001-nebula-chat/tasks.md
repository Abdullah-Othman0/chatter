---
description: "Task list for Nebula Chat application"
---

# Tasks: Nebula Chat Application

**Input**: Design documents from `/specs/001-nebula-chat/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Organization**: Tasks are mapped across the 3 core User Stories:
- US1: Authentication & Core Messaging
- US2: Profile & Persona Management
- US3: Group Conversations with AI

## Format: `[ID] [P?] [Story] Description`
- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)

---

## Phase 1: Setup (Shared Infrastructure)
**Purpose**: Project initialization and basic structure

- [x] T001 Create project root and generic `docker-compose.yml` for Postgres and Redis
- [x] T002 Initialize NestJS backend in `backend/` and configure Prisma
- [x] T003 Initialize React Vite frontend in `frontend/`
- [x] T004 [P] Configure Tailwind CSS, Framer Motion, and ESLint in frontend

---

## Phase 2: Foundational (Blocking Prerequisites)
**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented
**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T005 Setup Prisma schema (`backend/prisma/schema.prisma`) with all entities (`User`, `Persona`, `Conversation`, `Membership`, `Message`, `RefreshToken`)
- [x] T006 Generate Prisma client and run initial database migration
- [x] T007 [P] Implement `AuthModule` in backend (JWT, bcrypt, strategies, guards) in `backend/src/auth/`
- [x] T008 [P] Setup global exception filters and validation pipes in `backend/src/common/`
- [x] T009 [P] Configure React Query, Zustand `useAppStore.ts`, and Axios interceptors in `frontend/src/`
- [x] T010 Set up Socket.io Gateway skeleton in `backend/src/chat/`
- [x] T011 Build base UI components (`GlassCard`, `Button`, `Input`) in `frontend/src/components/ui/`

**Checkpoint**: Foundation ready - user story implementation can now begin.

---

## Phase 3: User Story 1 - Authentication & Core Messaging (Priority: P1) 🎯 MVP
**Goal**: Register, log in, and exchange real-time messages in a 1-on-1 direct chat.
**Independent Test**: Register two users in separate browsers, start a direct chat, and verify messages appear instantly without refresh.

### Implementation for User Story 1

- [x] T012 [P] [US1] Create REST endpoints for `/auth/register` and `/auth/login` in `backend/src/auth/auth.controller.ts`
- [x] T013 [P] [US1] Create REST endpoints for finding users (`/users/search`) in `backend/src/users/users.controller.ts`
- [x] T014 [US1] Build React pages for `/login` and `/register` using Glassmorphism in `frontend/src/features/auth/`
- [x] T015 [P] [US1] Create REST endpoints for creating `Conversation` and fetching paginated `Message`s in `backend/src/conversations/` and `backend/src/messages/`
- [x] T016 [US1] Implement `ChatGateway` events for `message:send` and broadcasting `message:new` in `backend/src/chat/chat.gateway.ts`
- [x] T017 [US1] Build frontend Chat layout and Sidebar (Conversations List) in `frontend/src/features/chat/`
- [x] T018 [US1] Build frontend 1-on-1 Chat Window, MessageBubble, and InputBar with delete logic @ [FR-011] in `frontend/src/features/chat/`
- [x] T019 [US1] Implement Socket.io custom hook `useSocket.ts` and connect message input/feed in frontend

**Checkpoint**: User Story 1 fully functional and testable independently.

---

## Phase 4: User Story 2 - Profile & Persona Management (Priority: P2)
**Goal**: Manage profile settings and create custom AI Personas with specific OpenAI system prompts.
**Independent Test**: Create an AI persona, define its prompt, start a 1-on-1 chat with it, and verify the AI streams a response accurately following its prompt.

### Implementation for User Story 2

- [ ] T020 [P] [US2] Create REST endpoints for `/users/me` (GET/PATCH) in `backend/src/users/users.controller.ts`
- [ ] T021 [P] [US2] Create REST endpoints for `/personas` CRUD operations in `backend/src/personas/personas.controller.ts`
- [ ] T022 [US2] Build frontend `/profile` page for user settings in `frontend/src/features/profile/`
- [ ] T023 [US2] Build frontend Persona Form modal for creating/editing AI agents in `frontend/src/features/personas/`
- [ ] T024 [P] [US2] Implement OpenAI streaming logic in `backend/src/ai/ai.service.ts`
- [ ] T025 [US2] Update `ChatGateway` to handle 1-on-1 AI message processing and emit `ai:stream:chunk` / `done`
- [ ] T026 [US2] Update frontend `MessageBubble` to handle receiving and rendering streaming AI tokens

**Checkpoint**: User Stories 1 AND 2 are both functional independently.

---

## Phase 5: User Story 3 - Group Conversations with AI (Priority: P3)
**Goal**: Complex group chats combining Humans and AIs, enforcing @mention triggers for AI.
**Independent Test**: Create a group with 2 humans and 1 AI. Verify AI only responds when @mentioned, and that multiple humans can chat without triggering it.

### Implementation for User Story 3

- [ ] T027 [US3] Expand `/conversations` endpoints to handle `GROUP` logic and `/members` manipulation in backend
- [ ] T028 [US3] Update frontend "New Chat" modal to support multi-select for Humans + AI personas in `frontend/src/features/chat/`
- [ ] T029 [US3] Implement context window (last 20 messages) and strict `@mention` triggering logic in `backend/src/chat/chat.service.ts`
- [ ] T030 [US3] Build frontend `@mention` autocomplete popup inside the `InputBar.tsx`
- [ ] T031 [US3] Build group member list panel (`AvatarStack`) and details view in `frontend/src/features/chat/`

**Checkpoint**: All user stories are active and independently functional.

---

## Phase 6: Polish & Cross-Cutting Concerns
**Purpose**: Improvements that affect multiple user stories

- [ ] T032 [P] Implement typing indicators (`typing:start`/`stop`) with 300ms debounce in `ChatGateway` and frontend hook
- [ ] T033 Implement AWS S3 presigned URL uploads (`/uploads/`) and image attachment preview in `InputBar`
- [ ] T034 [P] Build star field background CSS animation (`StarField.tsx`)
- [ ] T035 Add Framer Motion micro-interactions (hover, layout transitions) across all chat components
- [ ] T036 Refactor and clean up tech-debt across frontend and backend modules

---

## Dependencies & Execution Order

- **Setup (Phase 1)**: No dependencies - start immediately.
- **Foundational (Phase 2)**: Depends on Phase 1 - BLOCKS all user stories.
- **User Story 1 (P1)**: Depends on Phase 2 completion.
- **User Story 2 (P2)**: Can proceed logically after/alongside US1, but depends heavily on `Message` components created in US1.
- **User Story 3 (P3)**: Depends on completion of US1 and US2 for group dynamics and AI streaming foundations.
- **Polish (Final Phase)**: Depends on all stories being effectively complete.

---

## Parallel Opportunities

- **Phase 1 & 2**: Backend auth infrastructure (T007, T008) can be developed concurrently with Frontend base components (T009, T011).
- **User Story 1**: Backend REST endpoints (T012, T013, T015) can run entirely in parallel with frontend auth UI construction (T014).
- **User Story 2**: The OpenAI service (T024) and Profile/Persona REST endpoints (T020, T021) can be cleanly parallelized before wiring into the Gateway.

---

## Implementation Strategy
**MVP First**: Focus strictly on Phase 1, Phase 2, and Phase 3 (US1). Stop and validate the 1-on-1 human messaging. Once real-time mechanics are proven, advance to AI (US2) and then Group capabilities (US3).
