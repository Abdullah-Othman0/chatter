# Feature Specification: Nebula Chat Application

**Feature Branch**: `001-nebula-chat`  
**Created**: 2026-03-22  
**Status**: Draft  
**Input**: User description: "Nebula - product spec..."

## Clarifications

### Session 2026-03-22
- Q: If the OpenAI API fails (e.g., 429 Rate Limit or 500 Internal Error) when an AI Persona is triggered, how should the system handle this failure? → A: Inline Error Bubble: Send a system message bubble from the AI saying "I'm currently unavailable." (No automatic retries).
- Q: When a user deletes a message, should the system perform a hard delete or a soft delete (tombstone)? → A: Hard Delete: Permanently DELETE the row from PostgreSQL. Remove the bubble completely from the UI.
- Q: What is the maximum file size limit for user uploaded attachments per message? → A: 10MB limit per file.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Authentication & Core Messaging (Priority: P1)

As a user, I want to register and log in so that I can send real-time messages to other users.

**Why this priority**: Fundamental requirement before any other feature can be engaged.

**Independent Test**: Can be fully tested by registering a new account, logging in, creating a direct conversation with another user, and exchanging messages in real time.

**Acceptance Scenarios**:

1. **Given** I am a new user, **When** I fill out the registration form with valid details, **Then** my account is created and I am redirected to `/chat`.
2. **Given** I am in a direct conversation, **When** I send a message, **Then** it appears immediately via Socket.io for both users.

---

### User Story 2 - Profile & Persona Management (Priority: P2)

As a user, I want to manage my profile and create AI personas with custom system prompts so that I can interact with tailored AI agents.

**Why this priority**: Required for the unique selling point of the app (AI integration) and user personalization.

**Independent Test**: Can be fully tested by creating a new AI persona via the AI tab, configuring its custom system prompt, and starting a 1-on-1 AI chat.

**Acceptance Scenarios**:

1. **Given** I am logged in, **When** I create a new AI persona with a custom prompt, **Then** it is saved to my personas list.
2. **Given** I am in a 1-on-1 chat with my AI persona, **When** I send a message, **Then** the AI responds by streaming tokens and adhering to its custom system prompt.

---

### User Story 3 - Group Conversations with AI (Priority: P3)

As a user, I want to create complex group chats containing both humans and AI personas so that we can collaborate and interact dynamically.

**Why this priority**: Combines P1 (real-time chat) and P2 (AI personas) into a rich group environment.

**Independent Test**: Can be fully tested by creating a group, adding 1 human and 1 AI, and verifying the AI only responds when @mentioned.

**Acceptance Scenarios**:

1. **Given** a group chat with human and AI members, **When** humans chat, **Then** the AI remains silent until explicitly @mentioned.
2. **Given** I @mention an AI agent in a group, **When** the message is sent, **Then** only that AI agent streams a response based on the conversation context.

---

### Edge Cases

- What happens when real-time connection drops during an AI message stream? (Reconnection logic should fetch missed messages via paginated REST API).
- How does system handle long responses from AI exceeding the context window? (Truncate context strictly to the last 20 messages per instructions).
- What happens if two users @mention different AIs at the exact same time? (Both AIs should stream their responses concurrently to the room).
- What happens if the OpenAI API returns an error or rate limits the request? (The AI generates an Inline Error Bubble saying "I'm currently unavailable." with no automatic retries).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST enforce a dark galaxy-themed UI (deep space background, glassmorphism cards) and mobile-first responsive design.
- **FR-002**: System MUST execute backend logic using controllers, DTOs with validators, and services, ensuring no manual database queries exist outside the service layer.
- **FR-003**: System MUST emit and consume real-time socket events for chat messages (`message:new`, `message:updated`, `message:deleted`) and typing statuses.
- **FR-004**: System MUST NOT save an AI's message to the database until the entire stream has completed.
- **FR-005**: System MUST ensure that AI responds only when @mentioned in groups or when explicitly set to "always respond", while utilizing a context window of the last 20 messages.
- **FR-006**: System MUST authenticate all users using HTTP-only cookies containing JWTs and securely store passwords using bcrypt hashing.
- **FR-007**: System MUST debounce typing indicators (300ms) and auto-clear them after 3 seconds of no updates.
- **FR-008**: System MUST support cursor-based pagination (using createdAt + id) for fetching message history.
- **FR-009**: System MUST authorize users strictly through an injected user reference bound to the authenticated session context.
- **FR-010**: System MUST handle all file uploads via presigned cloud storage URLs, enforcing a strict 10MB size limit per file attachment.
- **FR-011**: System MUST perform hard cascading deletes uniformly on message records when a user removes a message, deleting it permanently from PostgreSQL and from the UI.

### Key Entities

- **User**: Represents platform users with credentials, avatars, and online statuses.
- **Persona**: Represents an AI agent created by a user with a specific model choice and custom system prompt.
- **Conversation**: Represents a direct, group, or AI-direct chat room container.
- **Membership**: Links users or personas to conversations with specific functional roles.
- **Message**: Represents a single chat entry from a User or Persona in a Conversation, including threaded replies and reactions.
- **RefreshToken**: Stores active JWT refresh tokens for secure session continuity.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can successfully register, log in, and send their first message in under 1 minute.
- **SC-002**: All real-time message events (human message / typing indicator) are broadcast to connected clients in under 200ms.
- **SC-003**: AI token streaming begins displaying to users within 2 seconds of a query.
- **SC-004**: System successfully maintains state across concurrent interactions involving multiple humans and AI agents in a single group room without overlapping logic.
