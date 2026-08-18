# Real-Time Chat App (MongoDB + Node/Express + Socket.IO + React)

A full-stack chat application with real-time messaging, a "user is typing..."
indicator, message history (persisted in MongoDB), an online-users list,
and join/leave notifications.

```
chat-app/
├── server/            Node + Express + Socket.IO + MongoDB (Mongoose)
│   ├── config/db.js
│   ├── models/Message.js
│   ├── routes/messages.js
│   ├── socket/socketHandler.js
│   ├── server.js
│   └── package.json
└── client/            React app (Create React App)
    ├── public/index.html
    ├── src/
    │   ├── components/
    │   │   ├── JoinForm.jsx
    │   │   ├── MessageList.jsx
    │   │   ├── MessageInput.jsx
    │   │   ├── TypingIndicator.jsx
    │   │   └── OnlineUsers.jsx
    │   ├── App.js
    │   ├── socket.js
    │   ├── index.js
    │   └── index.css
    └── package.json
```

## How the "typing..." feature works

1. As the user types in the message box, the client debounces keystrokes and
   emits a `typing` socket event (once, when they start) — see
   `client/src/components/MessageInput.jsx`.
2. If no keystroke happens for 1.5 seconds, or the message is sent, the
   client emits `stopTyping`.
3. The server (`server/socket/socketHandler.js`) tracks who's typing per
   room and broadcasts a `typingUpdate` event (an array of usernames) to
   everyone else in the room.
4. The client renders that list via `TypingIndicator.jsx` ("Alice is
   typing...", "Alice and Bob are typing...", etc.).

## 1. Prerequisites

- Node.js 18+
- A MongoDB instance — either local (`mongod`) or a free MongoDB Atlas
  cluster.

## 2. Set up the server

```bash
cd server
cp .env.example .env
# edit .env and set MONGO_URI to your MongoDB connection string
npm install
npm run dev      # starts on http://localhost:5000 (nodemon, auto-restarts)
# or: npm start
```

## 3. Set up the client

In a second terminal:

```bash
cd client
cp .env.example .env
# edit .env if your server isn't on http://localhost:5000
npm install
npm start         # opens http://localhost:3000
```

## 4. Try it out

- Open `http://localhost:3000` in two different browser tabs (or two
  browsers).
- Join the same room with two different usernames.
- Start typing in one tab — the other tab shows the typing indicator in
  real time.
- Send a message — it's saved to MongoDB and broadcast instantly via
  Socket.IO; refreshing the page reloads the last 50 messages from the
  database.

## Notes / possible extensions

- Rooms are just a text field right now — anyone who joins the same room
  name shares that room's messages.
- Online-user tracking and typing state are kept in memory on the server,
  which is fine for a single server instance; for multiple server
  instances you'd add the Socket.IO Redis adapter and move that state to
  Redis.
- You could add: authentication (JWT), private 1:1 messaging, read
  receipts, message editing/deleting, file/image sharing, and pagination
  for older message history.
