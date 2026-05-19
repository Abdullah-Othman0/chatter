# Nebula — product spec

## Overview

Nebula is a modern real-time chat application that blends human-to-human messaging with AI agents in a unified, beautiful interface. Users can chat directly with others, spin up AI personas with custom rules and names, and create group conversations that can include both humans and AI agents simultaneously.

**Stack:** React (Vite) · Tailwind CSS · NestJS · PostgreSQL · Prisma · Socket.io · OpenAI API  
**Theme:** Galaxy glassmorphism — deep space backgrounds, frosted glass cards, soft purple/indigo/violet palette, minimal and eye-friendly

---

## Design system

### Visual language

| Token | Value |
|---|---|
| Background | Deep space: `#05070f` base, subtle star field texture via CSS |
| Glass card | `background: rgba(255,255,255,0.05)` · `backdrop-filter: blur(16px)` · `border: 1px solid rgba(255,255,255,0.08)` |
| Primary accent | Soft violet `#a78bfa` (violet-400) |
| Secondary accent | Indigo `#818cf8` (indigo-400) |
| Muted text | `#94a3b8` (slate-400) |
| Danger | `#f87171` (red-400) |
| Success | `#34d399` (emerald-400) |
| Border radius | Cards: `16px` · Inputs: `12px` · Badges: `9999px` |
| Font | Display: `Syne` · Body: `Inter` (both from Google Fonts) |

### Tailwind config additions

```js
// tailwind.config.js
theme: {
  extend: {
    colors: {
      galaxy: {
        bg: '#05070f',
        card: 'rgba(255,255,255,0.05)',
        border: 'rgba(255,255,255,0.08)',
        muted: 'rgba(255,255,255,0.3)',
      }
    },
    backdropBlur: { glass: '16px' },
    fontFamily: {
      display: ['Syne', 'sans-serif'],
      body: ['Inter', 'sans-serif'],
    }
  }
}
```

### Glass card component

```tsx
// components/ui/GlassCard.tsx
export const GlassCard = ({ children, className = '' }) => (
  <div className={`
    bg-white/5 backdrop-blur-glass border border-white/8
    rounded-2xl p-4 transition-all duration-200
    hover:bg-white/[0.07] hover:border-white/[0.12]
    ${className}
  `}>
    {children}
  </div>
)
```

### Star field background

```tsx
// components/ui/StarField.tsx
// Render ~150 absolutely positioned dots with randomized size (1-2px),
// opacity (0.2-0.6), and a slow CSS twinkle animation.
// Mount once at root level, z-index: 0, pointer-events: none.
```

---

## Pages and routes

```
/                    → redirect to /login if not authed, else /chat
/login               → login page (email + password, or OAuth)
/register            → register page
/chat                → main chat layout (shell + default empty state)
/chat/:conversationId → active conversation
/profile             → profile management
/settings            → app settings (notifications, theme tweaks)
```

---

## Feature specifications

### 1. Authentication

**Pages:** `/login`, `/register`

**Fields on register:**
- Full name (required)
- Email (required, unique)
- Password (required, min 8 chars)
- Birthday (optional, date picker)

**Fields on login:**
- Email
- Password
- "Remember me" toggle

**Behavior:**
- JWT access token (15 min) + refresh token (7 days) stored in httpOnly cookies
- Auto-refresh via interceptor on 401
- Redirect to `/chat` on success
- "Forgot password" flow: email OTP → reset form

**NestJS modules:** `AuthModule`, `UsersModule`  
**Guards:** `JwtAuthGuard`, `RolesGuard`

---

### 2. Profile management

**Page:** `/profile`

**Editable fields:**
- Avatar image (upload → S3, show preview)
- Display name
- Username (unique, used for @mentions)
- Email (requires re-verification on change)
- Birthday
- Bio (max 160 chars)
- Status (Online / Away / Do not disturb / Invisible)

**UI layout:**
- Left column: avatar upload circle with camera icon overlay on hover
- Right column: form fields in glass cards, grouped by section
- Save button at bottom, disabled until changes detected
- Danger zone section at bottom: "Delete account"

---

### 3. Conversations list (sidebar)

**Location:** Left sidebar, always visible on desktop, drawer on mobile

**Sections (tabs):**
1. All — combined list
2. People — direct messages only
3. AI — conversations with AI agents only
4. Groups — multi-member rooms

**Each conversation item shows:**
- Avatar (user photo, AI avatar circle with initial, or group icon)
- Name
- Last message preview (truncated to 1 line)
- Timestamp (relative: "2m ago", "Yesterday", etc.)
- Unread badge (pill with count)
- Online indicator dot for human users

**Actions (on hover/long press):**
- Pin conversation
- Mute notifications
- Leave group (groups only)
- Delete conversation

**Top of sidebar:**
- Search input to filter conversations
- "New chat" button → opens modal

---

### 4. New conversation modal

**Trigger:** "New chat" button in sidebar

**Tabs:**
1. Direct message — search users by name or @username, select one
2. New group — name the group, search and add multiple users and/or AI agents
3. New AI chat — browse/select from the user's saved AI personas

**For groups:**
- Group name (required)
- Group avatar (optional emoji or image upload)
- Member selector: search field + chip list of selected members
- Members can be humans (from user's contacts or searched by username) or AI agents (from user's saved personas)
- Min 2 members required

---

### 5. Chat window

**Layout:** Fills remaining space after sidebar. Three zones: header, message list, input bar.

#### Header
- Back arrow (mobile)
- Avatar + name (clickable → opens member/AI detail panel)
- For groups: member count + AvatarStack (up to 4 overlapping avatars)
- Online status
- Action icons: search in conversation, call (stub), info/details

#### Message list
- Infinite scroll (load older messages on scroll up)
- Messages grouped by date with a divider label ("Today", "Monday", etc.)
- **User messages:** right-aligned, violet-tinted glass bubble
- **Other human messages:** left-aligned, white/5 glass bubble with sender avatar
- **AI messages:** left-aligned, indigo-tinted bubble with AI avatar + custom name
- Show sender name above message in group chats
- Timestamps on hover
- Reactions bar on hover (emoji picker, shows reaction counts)
- Reply threading: click reply → message is quoted in input
- Message status icons (sent ✓, delivered ✓✓, read ✓✓ in accent color)

#### Input bar
- Multiline textarea (auto-grows, max 5 lines)
- Emoji picker button
- File/image attach button (images preview inline; other files show as pill attachment)
- @mention autocomplete (triggers on `@`, shows dropdown of members)
- Send button (or Enter to send, Shift+Enter for newline)
- Typing indicator ("Nova is typing…") shown above input

---

### 6. AI persona management

**Access:** Via sidebar "AI" tab → "Create new AI" button, or from profile settings

**Create/edit AI persona form:**

| Field | Details |
|---|---|
| Name | Display name for the AI (e.g. "Nova", "Sage") |
| Avatar | Choose from preset galaxy-themed icons or upload image |
| Personality description | Short bio shown in group member lists (max 100 chars) |
| Custom system prompt | Full textarea — the "rules" given to this AI persona |
| Model | Dropdown: GPT-4o / GPT-4o mini / GPT-3.5 (user's API key or platform key) |
| Response style | Casual / Professional / Creative / Technical |
| Max response length | Short / Medium / Long |

**Behavior:**
- Persona is saved to DB, belongs to the creating user
- Can be added to any group the user creates
- When @mentioned in a group, the AI responds using its system prompt as context
- In a 1-on-1 AI chat, every message goes through that persona's prompt

**NestJS:** `PersonasModule` — CRUD endpoints, persona belongs to user

---

### 7. Group AI behavior

Groups can contain any mix of humans and AI agents.

**Rules:**
- AI agents do NOT auto-respond to every message
- AI responds when: (a) directly @mentioned, (b) it is the only non-human in a 1-on-1-like group, or (c) configured to "always respond" mode
- Multiple AIs can be in the same group; each responds only when @mentioned
- AI messages are streamed token by token via WebSocket
- Each AI maintains its own conversation context window (last N messages)

---

### 8. Real-time infrastructure

**Technology:** Socket.io (NestJS `@nestjs/websockets`)

**Events emitted by server:**
- `message:new` — new message in a conversation the client is in
- `message:updated` — edit or reaction added
- `message:deleted` — message removed
- `typing:start` / `typing:stop` — per-user per-conversation
- `user:status` — online/away/offline change
- `ai:stream:chunk` — streaming AI token
- `ai:stream:done` — AI finished responding

**Events emitted by client:**
- `message:send`
- `typing:start` / `typing:stop`
- `conversation:join` / `conversation:leave`

**Rooms:** Each conversation is a Socket.io room identified by `conversationId`.

---

## Data model (Prisma)

```prisma
model User {
  id            String         @id @default(cuid())
  email         String         @unique
  passwordHash  String
  name          String
  username      String         @unique
  birthday      DateTime?
  bio           String?
  avatarUrl     String?
  status        UserStatus     @default(ONLINE)
  createdAt     DateTime       @default(now())
  personas      Persona[]
  memberships   Membership[]
  messages      Message[]
  refreshTokens RefreshToken[]
}

enum UserStatus { ONLINE AWAY DND INVISIBLE }

model Persona {
  id           String   @id @default(cuid())
  userId       String
  name         String
  avatarUrl    String?
  description  String?
  systemPrompt String
  model        String   @default("gpt-4o")
  style        String   @default("casual")
  user         User     @relation(fields: [userId], references: [id])
  memberships  Membership[]
  messages     Message[]
}

model Conversation {
  id          String       @id @default(cuid())
  type        ConvType
  name        String?
  avatarUrl   String?
  createdAt   DateTime     @default(now())
  memberships Membership[]
  messages    Message[]
}

enum ConvType { DIRECT GROUP AI_DIRECT }

model Membership {
  id             String       @id @default(cuid())
  conversationId String
  userId         String?
  personaId      String?
  role           MemberRole   @default(MEMBER)
  alwaysRespond  Boolean      @default(false)
  joinedAt       DateTime     @default(now())
  conversation   Conversation @relation(fields: [conversationId], references: [id])
  user           User?        @relation(fields: [userId], references: [id])
  persona        Persona?     @relation(fields: [personaId], references: [id])
}

enum MemberRole { OWNER ADMIN MEMBER }

model Message {
  id             String       @id @default(cuid())
  conversationId String
  senderId       String?
  personaId      String?
  content        String
  replyToId      String?
  attachments    Json?
  reactions      Json?
  createdAt      DateTime     @default(now())
  editedAt       DateTime?
  conversation   Conversation @relation(fields: [conversationId], references: [id])
  sender         User?        @relation(fields: [senderId], references: [id])
  persona        Persona?     @relation(fields: [personaId], references: [id])
  replyTo        Message?     @relation("replies", fields: [replyToId], references: [id])
  replies        Message[]    @relation("replies")
}

model RefreshToken {
  id        String   @id @default(cuid())
  userId    String
  token     String   @unique
  expiresAt DateTime
  user      User     @relation(fields: [userId], references: [id])
}
```

---

## NestJS module structure

```
src/
  auth/
    auth.module.ts
    auth.controller.ts       ← /auth/login, /auth/register, /auth/refresh, /auth/logout
    auth.service.ts
    strategies/              ← jwt.strategy.ts, local.strategy.ts
    guards/                  ← jwt-auth.guard.ts, roles.guard.ts
    dto/                     ← login.dto.ts, register.dto.ts

  users/
    users.module.ts
    users.controller.ts      ← GET/PATCH /users/me, GET /users/:id, GET /users/search
    users.service.ts

  personas/
    personas.module.ts
    personas.controller.ts   ← CRUD /personas
    personas.service.ts

  conversations/
    conversations.module.ts
    conversations.controller.ts  ← CRUD /conversations, /conversations/:id/members
    conversations.service.ts

  messages/
    messages.module.ts
    messages.controller.ts   ← GET /conversations/:id/messages (paginated)
    messages.service.ts

  chat/
    chat.module.ts
    chat.gateway.ts          ← Socket.io gateway (all real-time events)
    chat.service.ts          ← orchestrates message save + AI trigger

  ai/
    ai.module.ts
    ai.service.ts            ← OpenAI streaming, persona prompt builder

  uploads/
    uploads.module.ts
    uploads.controller.ts    ← presigned S3 URL generation

  common/
    decorators/              ← @CurrentUser(), @Roles()
    filters/                 ← global exception filter
    interceptors/            ← logging, response transform
```

---

## React project structure

```
src/
  app/
    App.tsx                  ← Router setup
    routes.tsx

  features/
    auth/
      LoginPage.tsx
      RegisterPage.tsx
      useAuth.ts             ← auth context + hooks

    chat/
      ChatLayout.tsx         ← sidebar + outlet
      ConversationSidebar.tsx
      ConversationList.tsx
      ChatWindow.tsx
      MessageList.tsx
      MessageBubble.tsx
      InputBar.tsx
      TypingIndicator.tsx
      NewConversationModal.tsx

    profile/
      ProfilePage.tsx
      AvatarUpload.tsx

    personas/
      PersonaList.tsx
      PersonaForm.tsx        ← create / edit AI persona

  components/
    ui/
      GlassCard.tsx
      Button.tsx
      Input.tsx
      Avatar.tsx
      AvatarStack.tsx
      Badge.tsx
      Modal.tsx
      Dropdown.tsx
      EmojiPicker.tsx
      StarField.tsx          ← background stars

  hooks/
    useSocket.ts             ← Socket.io connection + event subscriptions
    useMessages.ts           ← infinite scroll message fetching
    useTyping.ts             ← debounced typing events

  lib/
    api.ts                   ← axios instance with interceptors
    socket.ts                ← socket.io-client singleton
    queryClient.ts           ← React Query setup

  store/
    useAppStore.ts           ← Zustand: current conversation, sidebar state, user
```

---

## Key packages

### Frontend
```bash
npm i react-router-dom @tanstack/react-query zustand
npm i socket.io-client
npm i axios
npm i @emoji-mart/react @emoji-mart/data
npm i react-dropzone
npm i date-fns
npm i framer-motion
```

### Backend
```bash
npm i @nestjs/websockets @nestjs/platform-socket.io socket.io
npm i @nestjs/jwt @nestjs/passport passport passport-jwt passport-local
npm i @prisma/client prisma
npm i openai
npm i @aws-sdk/client-s3 @aws-sdk/s3-request-presigner
npm i bcrypt class-validator class-transformer
npm i @nestjs/config
```

---

## Environment variables

```env
# NestJS .env
DATABASE_URL=postgresql://...
JWT_SECRET=...
JWT_REFRESH_SECRET=...
OPENAI_API_KEY=...
AWS_REGION=...
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
S3_BUCKET=...
CLIENT_ORIGIN=http://localhost:5173
```

```env
# React .env
VITE_API_URL=http://localhost:3000
VITE_WS_URL=http://localhost:3000
```

---

## Build phases

### Phase 1 — Core (weeks 1–3)
Auth (register/login/JWT) · Profile management · Conversation list + create direct chat · Real-time 1-on-1 messaging via Socket.io · Basic galaxy UI shell with glassmorphism

### Phase 2 — AI (weeks 4–5)
AI persona CRUD · 1-on-1 AI chat with streaming · @mention triggering in groups · Persona system prompt injection

### Phase 3 — Groups (weeks 6–7)
Group creation with mixed human + AI members · Group member management · Roles (owner/admin/member) · Multiple AI agents in one group

### Phase 4 — Polish (week 8)
Reactions · Reply threading · File/image attachments · Message search · Notification badges · Mobile responsiveness · Star field animation · Micro-interactions (framer-motion)

---

## AI message flow (per request)

```
1. User sends message in a conversation that contains a Persona
2. ChatGateway receives message:send event
3. MessagesService saves the user message to DB
4. ChatGateway broadcasts message:new to room
5. AiService checks: should this persona respond?
   (direct AI chat → always | @mentioned → yes | alwaysRespond flag → yes)
6. AiService builds prompt:
   - system: persona.systemPrompt
   - messages: last 20 messages in conversation (with roles)
7. AiService calls openai.chat.completions.create({ stream: true })
8. For each chunk: gateway emits ai:stream:chunk to room
9. On stream end: full content saved as Message with personaId set
10. Gateway emits ai:stream:done + message:new with full message
```

---

## Notes for the AI coding assistant

- Use `@CurrentUser()` decorator everywhere auth is needed — never trust client-sent user IDs
- All AI responses must be saved to DB after streaming completes, not before
- Typing indicators must be debounced (300ms) and auto-cleared after 3s of no updates
- Presigned S3 URLs should expire in 60 seconds; serve files via CloudFront or signed read URLs
- Paginate messages with cursor-based pagination (use `createdAt` + `id` as cursor), not offset
- Socket rooms should be joined on conversation open and left on unmount
- Persona system prompts are user-supplied — sanitize but do not truncate (they may be long)
- The `Membership` model handles both human users (`userId`) and AI agents (`personaId`) — exactly one should be non-null per row