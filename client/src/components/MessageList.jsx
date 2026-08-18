import React, { useEffect, useRef } from 'react';

function formatTime(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function MessageList({ messages, currentUser, systemNotices }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, systemNotices]);

  // Merge messages and system notices by time for a single chronological feed
  const feed = [...messages, ...systemNotices].sort(
    (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
  );

  return (
    <div className="message-list">
      {feed.map((item) =>
        item.system ? (
          <div key={item._id} className="system-notice">
            {item.message}
          </div>
        ) : (
          <div
            key={item._id}
            className={`message-row ${item.username === currentUser ? 'own' : ''}`}
          >
            <div className="message-bubble">
              {item.username !== currentUser && (
                <div className="message-sender">{item.username}</div>
              )}
              <div className="message-text">{item.text}</div>
              <div className="message-time">{formatTime(item.createdAt)}</div>
            </div>
          </div>
        )
      )}
      <div ref={bottomRef} />
    </div>
  );
}
