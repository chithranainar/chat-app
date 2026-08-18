const Message = require('../models/Message');

// In-memory maps (fine for a single-server instance / demo purposes).
// socket.id -> { username, room }
const activeUsers = new Map();
// room -> Set of usernames currently typing
const typingUsers = new Map();

function getRoomUsers(room) {
  return Array.from(activeUsers.values())
    .filter((u) => u.room === room)
    .map((u) => u.username);
}

function socketHandler(io) {
  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // --- User joins a room ---
    socket.on('join', async ({ username, room = 'general' }) => {
      if (!username || !username.trim()) return;

      socket.join(room);
      activeUsers.set(socket.id, { username: username.trim(), room });

      // Let others in the room know someone joined
      socket.to(room).emit('userJoined', {
        username,
        message: `${username} joined the chat`,
      });

      // Send the updated online users list to everyone in the room
      io.to(room).emit('onlineUsers', getRoomUsers(room));

      // Send recent message history to the joining user only
      try {
        const history = await Message.find({ room })
          .sort({ createdAt: -1 })
          .limit(50)
          .lean();
        socket.emit('messageHistory', history.reverse());
      } catch (err) {
        console.error('Error loading history:', err.message);
      }
    });

    // --- New chat message ---
    socket.on('sendMessage', async ({ text }) => {
      const user = activeUsers.get(socket.id);
      if (!user || !text || !text.trim()) return;

      try {
        const saved = await Message.create({
          room: user.room,
          username: user.username,
          text: text.trim(),
        });

        // Broadcast to everyone in the room (including sender)
        io.to(user.room).emit('newMessage', {
          _id: saved._id,
          username: saved.username,
          text: saved.text,
          room: saved.room,
          createdAt: saved.createdAt,
        });

        // Clear typing status for this user once they've sent a message
        const roomTyping = typingUsers.get(user.room);
        if (roomTyping) {
          roomTyping.delete(user.username);
          socket.to(user.room).emit('typingUpdate', Array.from(roomTyping));
        }
      } catch (err) {
        console.error('Error saving message:', err.message);
        socket.emit('errorMessage', 'Message could not be sent.');
      }
    });

    // --- Typing indicator: user started typing ---
    socket.on('typing', () => {
      const user = activeUsers.get(socket.id);
      if (!user) return;

      if (!typingUsers.has(user.room)) {
        typingUsers.set(user.room, new Set());
      }
      typingUsers.get(user.room).add(user.username);

      // Broadcast the current list of typing users to everyone else in the room
      socket.to(user.room).emit('typingUpdate', Array.from(typingUsers.get(user.room)));
    });

    // --- Typing indicator: user stopped typing ---
    socket.on('stopTyping', () => {
      const user = activeUsers.get(socket.id);
      if (!user) return;

      const roomTyping = typingUsers.get(user.room);
      if (roomTyping) {
        roomTyping.delete(user.username);
        socket.to(user.room).emit('typingUpdate', Array.from(roomTyping));
      }
    });

    // --- Disconnect ---
    socket.on('disconnect', () => {
      const user = activeUsers.get(socket.id);
      if (user) {
        activeUsers.delete(socket.id);

        const roomTyping = typingUsers.get(user.room);
        if (roomTyping) {
          roomTyping.delete(user.username);
          socket.to(user.room).emit('typingUpdate', Array.from(roomTyping));
        }

        socket.to(user.room).emit('userLeft', {
          username: user.username,
          message: `${user.username} left the chat`,
        });
        io.to(user.room).emit('onlineUsers', getRoomUsers(user.room));
      }
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });
}

module.exports = socketHandler;
