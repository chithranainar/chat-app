import React, { useEffect, useState, useCallback } from 'react';
import { socket } from './socket';
import JoinForm from './components/JoinForm';
import MessageList from './components/MessageList';
import TypingIndicator from './components/TypingIndicator';
import MessageInput from './components/MessageInput';
import OnlineUsers from './components/OnlineUsers';
import './index.css';

export default function App() {
  const [joined, setJoined] = useState(false);
  const [username, setUsername] = useState('');
  const [room, setRoom] = useState('general');

  const [messages, setMessages] = useState([]);
  const [systemNotices, setSystemNotices] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);

  useEffect(() => {
    if (!joined) return undefined;

    socket.connect();
    socket.emit('join', { username, room });

    socket.on('messageHistory', (history) => {
      setMessages(history);
    });

    socket.on('newMessage', (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    socket.on('userJoined', ({ message }) => {
      setSystemNotices((prev) => [
        ...prev,
        { _id: `sys-${Date.now()}-${Math.random()}`, system: true, message, createdAt: new Date() },
      ]);
    });

    socket.on('userLeft', ({ message }) => {
      setSystemNotices((prev) => [
        ...prev,
        { _id: `sys-${Date.now()}-${Math.random()}`, system: true, message, createdAt: new Date() },
      ]);
    });

    socket.on('onlineUsers', (users) => {
      setOnlineUsers(users);
    });

    socket.on('typingUpdate', (users) => {
      setTypingUsers(users);
    });

    socket.on('errorMessage', (msg) => {
      console.error(msg);
    });

    return () => {
      socket.off('messageHistory');
      socket.off('newMessage');
      socket.off('userJoined');
      socket.off('userLeft');
      socket.off('onlineUsers');
      socket.off('typingUpdate');
      socket.off('errorMessage');
      socket.disconnect();
    };
  }, [joined, username, room]);

  const handleJoin = useCallback(({ username: name, room: r }) => {
    setUsername(name);
    setRoom(r);
    setJoined(true);
  }, []);

  const handleSend = useCallback((text) => {
    socket.emit('sendMessage', { text });
  }, []);

  if (!joined) {
    return <JoinForm onJoin={handleJoin} />;
  }

  return (
    <div className="chat-app">
      <aside className="sidebar">
        <div className="room-info">
          <h2># {room}</h2>
          <p>Signed in as {username}</p>
        </div>
        <OnlineUsers users={onlineUsers} currentUser={username} />
      </aside>

      <main className="chat-main">
        <MessageList
          messages={messages}
          systemNotices={systemNotices}
          currentUser={username}
        />
        <TypingIndicator typingUsers={typingUsers.filter((u) => u !== username)} />
        <MessageInput onSend={handleSend} />
      </main>
    </div>
  );
}
