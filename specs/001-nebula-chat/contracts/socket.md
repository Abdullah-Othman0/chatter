# Socket.io Contracts

This document strictly defines the real-time event payloads emitted and consumed by the Socket.io Gateway.

## Connection
Clients must connect to the namespace `/` providing the `Authorization: Bearer <token>` in the handshake.

## Client-to-Server Events

### `conversation:join`
- **Payload**: `{ conversationId: string }`
- **Action**: Subscribes the socket to the conversation's room.

### `conversation:leave`
- **Payload**: `{ conversationId: string }`
- **Action**: Unsubscribes the socket from the room.

### `message:send`
- **Payload**: `{ conversationId: string, content: string, replyToId?: string, attachments?: any[] }`
- **Action**: Persists message and broadcasts `message:new`. If AI @mentioned, triggers AI stream.

### `typing:start` / `typing:stop`
- **Payload**: `{ conversationId: string }`
- **Action**: Broadcasts typing status to the room.

## Server-to-Client Events

### `message:new`
- **Payload**: `Message` object (fully populated with sender details).

### `message:updated`
- **Payload**: `{ id: string, content?: string, reactions?: any[] }`

### `typing:start` / `typing:stop`
- **Payload**: `{ conversationId: string, userId: string }`

### `ai:stream:chunk`
- **Payload**: `{ conversationId: string, personaId: string, chunk: string }`
- **Action**: Appends text to the active AI message bubble.

### `ai:stream:done`
- **Payload**: `{ conversationId: string, personaId: string, fullMessage: Message }`
- **Action**: Finalizes the AI message stream and replaces the temporary bubble with the persisted Message entity.
