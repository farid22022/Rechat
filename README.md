# Pulse Chat

Pulse Chat is an original Messenger-inspired realtime chat application built with React, Vite, Tailwind CSS, Framer Motion, Socket.IO, Express, MongoDB, JWT, bcrypt, and Multer. It intentionally avoids Facebook/Messenger branding, logos, copied icons, names, and copyrighted UI assets.

## Project Overview

- Register, log in, auto-hydrate sessions with JWT, and protect private routes.
- Search users, start one-to-one conversations, create group chats, and manage chat state.
- Send realtime messages over Socket.IO with typing indicators, online status, seen events, unread counts, reactions, replies, edits, local delete, and delete-for-everyone behavior.
- Share images and files through Multer-backed uploads with type and size limits.
- Manage profile information, avatar, dark/light mode, notification preferences, privacy toggles, and theme color.
- Seed demo data with 5 users, 10 conversations, and text/file message examples.

## Folder Structure

```text
client/
  src/api/                Axios client and REST wrappers
  src/components/         Auth, chat, conversation, layout, modal, shared UI
  src/hooks/              Socket event hook
  src/pages/              Login, Register, Chat, Profile, Settings
  src/routes/             Protected route
  src/socket/             Socket.IO client singleton
  src/store/              Zustand auth and chat stores
  src/utils/              Formatting and conversation helpers
server/
  config/                 MongoDB connection
  controllers/            Auth, user, conversation, message handlers
  middleware/             JWT auth, errors, uploads
  models/                 User, Conversation, Message schemas
  routes/                 REST route modules
  seed/                   Demo seed script
  socket/                 Socket.IO event handlers
  utils/                  Token and validation helpers
```

## Backend Implementation

The Express API uses JWT middleware for all private endpoints, bcrypt password hashing, Mongoose models, input sanitization helpers, rate limiting, Helmet, CORS, and Multer upload validation. Uploaded files are served from `server/uploads`.

Authentication supports two paths:

- Firebase Auth email/password and Google sign-in for real user accounts.
- The backend verifies the Firebase ID token at `POST /api/auth/firebase`, creates or links a MongoDB user, then returns the app JWT used by chat APIs and Socket.IO.

## Frontend Implementation

The React app uses Firebase Auth, route guards, Zustand global state, Axios interceptors, Socket.IO client setup, Framer Motion transitions, lucide-react icons, skeleton loaders, responsive mobile chat navigation, desktop three-panel layout, image preview modal, expanded settings, and profile management.

## Socket.IO Implementation

Clients authenticate with `setup`, join conversation rooms, emit typing and seen events, and receive `message_received`, `conversation_updated`, `typing_received`, `stop_typing_received`, `user_status_changed`, and `message_seen`.

## Database Models

- `User`: identity, hashed password, avatar, bio, presence, blocked users, notification/privacy/theme settings.
- `Conversation`: private/group type, members, admins, per-user pin/archive/mute/unread state, last message.
- `Message`: text, emoji, image/file/audio/link metadata, replies, reactions, seen/delivered arrays, edit/delete state.

## Setup Commands

Start MongoDB first. For local development, MongoDB should be running at `mongodb://127.0.0.1:27017`.

If you want to use MongoDB Atlas instead, update `server/.env` with your Atlas connection string and make sure your network can resolve and reach the cluster.

```bash
cd server
copy .env.example .env
npm install
npm run seed
npm run dev
```

```bash
cd client
copy .env.example .env
npm install
npm run dev
```

Seeded demo login:

```text
mira@example.com
password123
```

For Firebase sign-in, enable these providers in Firebase Console for project `rchat-5eb33`:

- Authentication > Sign-in method > Email/Password
- Authentication > Sign-in method > Google

For local development, keep `FIREBASE_PROJECT_ID=rchat-5eb33` in `server/.env`.

## Testing Steps

1. Start MongoDB locally at `mongodb://127.0.0.1:27017`.
2. Run `npm run seed` in `server`.
3. Run `npm run dev` in `server`.
4. Run `npm run dev` in `client`.
5. Open `http://localhost:5173`, log in as a demo user, search for another user, send messages, react to messages, upload a small image/file, and open settings/profile.
6. Open a second browser profile and log in as another seeded user to verify realtime delivery, typing, online status, and seen events.

## Future Improvements

- Add Cloudinary storage for production media delivery.
- Add refresh-token rotation and cookie-based session hardening.
- Add email verification and password reset.
- Add full admin moderation tooling.
- Add real voice recording, rich link unfurling, and push notifications.
- Add automated API tests with an in-memory MongoDB test harness.
