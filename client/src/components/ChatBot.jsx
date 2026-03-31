import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';

const QUICK_REPLIES = [
  'Which doctor for headache?', 'Book an appointment', 'Check my symptoms',
  'Available doctors today', 'Cancel appointment', 'Doctor fees'
];

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, role: 'bot', text: "👋 Hi! I'm **MediBot**, your AI health assistant!\n\nI can help you find the right doctor, check your symptoms, and guide you through booking. How can I help you today?" }
  ]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  const sendMessage = async (text = input.trim()) => {
    if (!text) return;
    const userMsg = { id: Date.now(), role: 'user', text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setTyping(true);

    try {
      const { data } = await api.post('/ai/chat', { message: text });
      setTyping(false);
      const botMsg = { id: Date.now() + 1, role: 'bot', text: data.reply, action: data.action };
      setMessages(prev => [...prev, botMsg]);

      if (data.action === 'navigate_doctors') {
        setTimeout(() => { setOpen(false); navigate('/doctors'); }, 2000);
      } else if (data.action === 'navigate_dashboard') {
        setTimeout(() => { setOpen(false); navigate('/patient'); }, 2000);
      } else if (data.action === 'symptom_check') {
        setTimeout(() => { setOpen(false); navigate('/symptom-checker'); }, 2500);
      } else if (data.action === 'emergency') {
        setTimeout(() => navigate('/doctors?emergency=true'), 2500);
      }
    } catch {
      setTyping(false);
      setMessages(prev => [...prev, { id: Date.now() + 1, role: 'bot', text: "⚠️ I'm having trouble connecting right now. Please check if the server is running." }]);
    }
  };

  const renderText = (text) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\n/g, '<br/>');
  };

  return (
    <>
      <button
        className="chatbot-trigger"
        onClick={() => setOpen(!open)}
        id="chatbot-toggle-btn"
        title="Chat with MediBot"
        aria-label="Open AI ChatBot"
      >
        {open ? '✕' : '🤖'}
      </button>

      {open && (
        <div className="chatbot-window" id="chatbot-window">
          <div className="chatbot-header">
            <div className="chatbot-header-icon">🤖</div>
            <div>
              <div className="chatbot-header-title">MediBot AI</div>
              <div className="chatbot-header-subtitle">● Online · AI Health Assistant</div>
            </div>
            <button className="chatbot-close" onClick={() => setOpen(false)}>✕</button>
          </div>

          <div className="chatbot-messages" id="chatbot-messages">
            {messages.map(msg => (
              <div key={msg.id} className={`chat-message ${msg.role}`}>
                {msg.role === 'bot' && (
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'var(--gradient-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', marginBottom: '0.3rem' }}>🤖</div>
                )}
                <div
                  className="chat-bubble"
                  dangerouslySetInnerHTML={{ __html: renderText(msg.text) }}
                />
              </div>
            ))}
            {typing && (
              <div className="chat-message bot">
                <div className="chat-bubble" style={{ padding: '0.5rem 1rem' }}>
                  <div className="typing-indicator">
                    <div className="typing-dot" />
                    <div className="typing-dot" />
                    <div className="typing-dot" />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {messages.length <= 2 && (
            <div className="quick-replies">
              {QUICK_REPLIES.slice(0, 4).map(r => (
                <button key={r} className="quick-reply" onClick={() => sendMessage(r)}>{r}</button>
              ))}
            </div>
          )}

          <div className="chatbot-input-area">
            <input
              className="chatbot-input"
              placeholder="Type your message or symptoms..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendMessage()}
              id="chatbot-input"
            />
            <button className="chatbot-send" onClick={() => sendMessage()} id="chatbot-send-btn">➤</button>
          </div>
        </div>
      )}
    </>
  );
}
