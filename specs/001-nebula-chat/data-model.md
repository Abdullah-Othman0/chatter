# Data Model: Nebula Chat

This document defines the core data entities, relationships, and validation rules for the implementation phase.

## Entities

### `User`
- **Fields**: `id` (CUID), `email` (unique), `passwordHash`, `name`, `username` (unique), `birthday` (optional datetime), `bio` (optional string), `avatarUrl` (optional string), `status` (UserStatus), `createdAt`
- **Relationships**:
  - `personas`: 1-to-many `Persona`
  - `memberships`: 1-to-many `Membership`
  - `messages`: 1-to-many `Message`
  - `refreshTokens`: 1-to-many `RefreshToken`
- **Validation**: Email must be valid format. Username must be unique and alphanumeric-only without spaces.

### `Persona`
- **Fields**: `id` (CUID), `userId` (foreign key), `name`, `avatarUrl` (optional), `description` (optional), `systemPrompt`, `model` (default gpt-4o), `style` (default casual)
- **Relationships**:
  - `user`: Many-to-1 `User`
  - `memberships`: 1-to-many `Membership`
  - `messages`: 1-to-many `Message`
- **Validation**: Strict boundary limits on `systemPrompt` (though not truncated internally).

### `Conversation`
- **Fields**: `id` (CUID), `type` (ConvType enum: DIRECT, GROUP, AI_DIRECT), `name` (optional), `avatarUrl` (optional), `createdAt`
- **Relationships**:
  - `memberships`: 1-to-many `Membership`
  - `messages`: 1-to-many `Message`
- **Validation**: GROUP requires a `name`. DIRECT limits memberships to exactly 2. AI_DIRECT limits memberships to exactly 1 User and 1 Persona.

### `Membership`
- **Fields**: `id` (CUID), `conversationId` (foreign key), `userId` (optional foreign key), `personaId` (optional foreign key), `role` (MemberRole: OWNER, ADMIN, MEMBER), `alwaysRespond` (boolean, default false), `joinedAt`
- **Relationships**:
  - `conversation`: Many-to-1 `Conversation`
  - `user`: Many-to-1 `User`
  - `persona`: Many-to-1 `Persona`
- **Validation**: Exactly ONE of `userId` or `personaId` must be non-null (XOR constraint enforcement).

### `Message`
- **Fields**: `id` (CUID), `conversationId` (foreign key), `senderId` (optional foreign key), `personaId` (optional foreign key), `content`, `replyToId` (optional foreign key), `attachments` (JSON), `reactions` (JSON), `createdAt`, `editedAt` (optional datetime)
- **Relationships**:
  - `conversation`: Many-to-1 `Conversation`
  - `sender`: Many-to-1 `User`
  - `persona`: Many-to-1 `Persona`
  - `replyTo`: Many-to-1 `Message`
  - `replies`: 1-to-many `Message`
- **Validation**: Exactly ONE of `senderId` or `personaId` must be non-null. Cannot save AI messages partially during streaming.

### `RefreshToken`
- **Fields**: `id` (CUID), `userId` (foreign key), `token` (unique string), `expiresAt`
- **Relationships**:
  - `user`: Many-to-1 `User`
- **Validation**: Token must be cryptographically secure handle. Expiration date enforced by auth guards.
