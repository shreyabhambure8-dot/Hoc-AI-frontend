# ChatGPT Clone — Frontend

A responsive React chat client with a ChatGPT-inspired interface. Conversation data and AI responses come from the configured backend; the frontend does not generate placeholder answers.

## Requirements

- Node.js 20.19+ or 22.12+
- npm
- The companion Node.js API running at `http://localhost:5000` (or your configured URL)

## Setup

From this directory:

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Open the Vite URL printed in the terminal. To create a production build, run `npm run build`; `npm run preview` serves that build locally.

## Configuration

Set `VITE_API_BASE_URL` in `.env` to the backend API root, including `/api`:

```dotenv
VITE_API_BASE_URL=http://localhost:5000/api
```

Restart Vite after changing environment variables. The backend must allow the frontend's development/production origin through CORS.

## Backend API

The client uses Axios for conversation CRUD and `fetch()` for the streaming response body:

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/chat` | Non-streaming chat service helper |
| `POST` | `/chat/stream` | Stream an AI response |
| `GET` | `/conversations` | Load conversation history |
| `GET` | `/conversations/:id` | Load a selected conversation |
| `PATCH` | `/conversations/:id` | Rename a conversation (`{ "title": "..." }`) |
| `DELETE` | `/conversations/:id` | Delete a conversation |

Chat requests send `{ "message": "...", "conversationId": "..." }`; `conversationId` is omitted for new chats. The streaming endpoint should return a `text/event-stream` response, with each `data:` frame containing plain text or JSON with a `delta`, `token`, `content`, `text`, or `response` string. `[DONE]` frames are ignored. The client also accepts a plain-text streamed response and a JSON response with a complete answer. The server should expose the created conversation id in a streamed JSON frame (`conversationId`, `id`, or `_id`) and persist both user and assistant messages to MongoDB.

Conversation objects may use `id` or `_id`, and include `title`, `createdAt`/`updatedAt`, and `messages`. Messages should include `role` (`user` or `assistant`) and `content` (or `text`).

## Features

- Responsive sidebar drawer, conversation search/history, rename and delete
- Streaming responses with stop generation, markdown, GFM tables and syntax-highlighted code
- Light/dark theme persistence and selected-conversation persistence
- Keyboard support: `Enter` sends, `Shift+Enter` adds a line, `Ctrl/⌘+K` starts a new chat
- Accessible loading, network-error, copy, feedback, and confirmation states

File attachment is currently a clearly marked placeholder; upload support requires a corresponding backend API.
