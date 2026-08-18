import React, { useState } from 'react';

export default function JoinForm({ onJoin }) {
  const [username, setUsername] = useState('');
  const [room, setRoom] = useState('general');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!username.trim()) return;
    onJoin({ username: username.trim(), room: room.trim() || 'general' });
  };

  return (
    <div className="join-screen">
      <form className="join-form" onSubmit={handleSubmit}>
        <h1>Join Chat</h1>
        <label>
          Username
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter your name"
            autoFocus
            required
          />
        </label>
        <label>
          Room
          <input
            type="text"
            value={room}
            onChange={(e) => setRoom(e.target.value)}
            placeholder="general"
          />
        </label>
        <button type="submit">Join</button>
      </form>
    </div>
  );
}
