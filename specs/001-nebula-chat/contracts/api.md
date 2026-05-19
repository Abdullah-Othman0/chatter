# REST API Contracts

This document outlines the primary REST interface for the Nebula Chat backend.

## Authentication (`/auth`)
- `POST /auth/register`: `{ email, password, name }` -> `{ accessToken, user }`
- `POST /auth/login`: `{ email, password }` -> `{ accessToken, user }`
- `POST /auth/refresh`: (Requires RefreshToken cookie) -> `{ accessToken }`
- `POST /auth/logout`: Clears cookies.

## Users & Profiles (`/users`)
- `GET /users/me`: Returns current user combined with active settings.
- `PATCH /users/me`: Updates bio, avatarUrl, display name.
- `GET /users/search?q={query}`: Returns matching users for group invites.

## Personas (`/personas`)
- `POST /personas`: `{ name, systemPrompt, model, style }` -> `{ persona }`
- `GET /personas`: Lists user's created AI personas.
- `PATCH /personas/:id`: Updates persona configuration.
- `DELETE /personas/:id`: Deletes persona.

## Conversations & Memberships (`/conversations`)
- `POST /conversations`: `{ type, name?, userIds?, personaIds? }` -> `{ conversation }`
- `GET /conversations`: Lists conversations for current user.
- `GET /conversations/:id/messages?cursor={id}`: Paginated messages.
- `POST /conversations/:id/members`: Adds users/personas to a group.

## File Uploads (`/uploads`)
- `GET /uploads/presigned-url?filename={name}&contentType={type}` -> `{ url, key }`
