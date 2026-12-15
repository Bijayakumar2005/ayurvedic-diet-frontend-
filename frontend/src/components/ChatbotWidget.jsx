import React, { useEffect, useRef, useState } from 'react';
import { apiRequest } from '../api/client';

export default function ChatbotWidget({ open, onClose }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, open]);

  if (!open) return null;

  const handleSend = async (e) => {
    e.preventDefault();
    const question = input.trim();
    if (!question || sending) return;

    setMessages((prev) => [...prev, { sender: 'user', text: question }]);
    setInput('');
    setSending(true);

    try {
      const data = await apiRequest('/api/chat/chat', {
        method: 'POST',
        body: JSON.stringify({ message: question }),
      });
      setMessages((prev) => [
        ...prev,
        { sender: 'bot', text: data.reply || 'No response received.' },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { sender: 'bot', text: 'Sorry, I’m offline.' },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div id="chatbot-window">
      <header>
        <span>Ayurveda Chatbot</span>
        <button
          type="button"
          className="chatbot-close"
          onClick={onClose}
          aria-label="Close chatbot"
        >
          ×
        </button>
      </header>

      <div id="chat-messages">
        {messages.length === 0 && (
          <div style={{ color: '#666', fontSize: '13px', textAlign: 'center', marginTop: '20px' }}>
            Ask a general question about Ayurveda. Keep personal health details out of chat.
          </div>
        )}
        {messages.map((msg, idx) =>
          msg.sender === 'user' ? (
            <div key={idx} style={{ textAlign: 'right', margin: '8px 0' }}>
              <b>You:</b> {msg.text}
            </div>
          ) : (
            <div key={idx} style={{ textAlign: 'left', color: '#4caf50', margin: '8px 0' }}>
              <b>Bot:</b>{' '}
              <span style={{ whiteSpace: 'pre-wrap' }}>{msg.text}</span>
            </div>
          )
        )}
        <div ref={messagesEndRef} />
      </div>

      <form className="chat-input-row" onSubmit={handleSend}>
        <input
          id="chat-input"
          type="text"
          maxLength={1500}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask me anything..."
          disabled={sending}
        />
        <button id="send-btn" type="submit" disabled={sending}>
          {sending ? '...' : 'Send'}
        </button>
      </form>
    </div>
  );
}
