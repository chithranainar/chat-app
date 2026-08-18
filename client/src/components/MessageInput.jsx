import React, { useRef, useState } from 'react';
import { socket } from '../socket';

const TYPING_TIMER_MS = 1500;

export default function MessageInput({ onSend }) {
  const [text, setText] = useState('');
  const isTypingRef = useRef(false);
  const timeoutRef = useRef(null);

  const stopTyping = () => {
    if (isTypingRef.current) {
      isTypingRef.current = false;
      socket.emit('stopTyping');
    }
    clearTimeout(timeoutRef.current);
  };

  const handleChange = (e) => {
    setText(e.target.value);

    if (!isTypingRef.current) {
      isTypingRef.current = true;
      socket.emit('typing');
    }

    // Reset the "stop typing" timer on every keystroke
    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(stopTyping, TYPING_TIMER_MS);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;

    onSend(trimmed);
    setText('');
    stopTyping();
  };

  return (
    <form className="message-input" onSubmit={handleSubmit}>
      <input
        type="text"
        value={text}
        onChange={handleChange}
        onBlur={stopTyping}
        placeholder="Type a message..."
        autoComplete="off"
      />
      <button type="submit" disabled={!text.trim()}>
        Send
      </button>
    </form>
  );
}
