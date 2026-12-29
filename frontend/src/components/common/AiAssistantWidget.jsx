import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, X, Send, ArrowRight, Bot, User as UserIcon } from 'lucide-react';
import { aiService } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const ADMIN_PROMPTS = [
  'Show vacant rooms',
  'Fee collection summary',
  'Pending complaints',
  'Latest notices',
];

const STUDENT_PROMPTS = [
  'What is my room info?',
  'Do I have pending fees?',
  'Status of my complaints',
  'Latest notices',
];

const renderFormattedText = (text) => {
  const lines = String(text || '').split('\n');
  return lines.map((line, lineIdx) => {
    const parts = line.split(/(\*\*.*?\*\*)/g);
    return (
      <div key={lineIdx} style={{ marginBottom: lineIdx < lines.length - 1 ? '4px' : 0 }}>
        {parts.map((part, idx) =>
          part.startsWith('**') && part.endsWith('**') ? (
            <strong key={idx}>{part.slice(2, -2)}</strong>
          ) : (
            <React.Fragment key={idx}>{part}</React.Fragment>
          )
        )}
      </div>
    );
  });
};

const AiAssistantWidget = () => {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState(() => [
    {
      id: 'welcome',
      role: 'assistant',
      text: isAdmin
        ? 'Hi Warden! I use **Perplexity Decider v1.3** to route your questions to live HostelHub data and classify maintenance tickets.'
        : `Hi${user?.name ? ` ${user.name.split(' ')[0]}` : ''}! I can check your live room, fees, complaints, or notices — or classify a maintenance issue.`,
      actions: [],
      meta: null,
    },
  ]);

  const bottomRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isLoading]);

  const sendMessage = async (textOverride) => {
    const text = (textOverride ?? input).trim();
    if (!text || isLoading) return;

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text };
    setMessages((prev) => [...prev, userMsg]);
    if (!textOverride) setInput('');
    setIsLoading(true);

    try {
      const res = await aiService.chat(text);
      const data = res.data?.data || {};
      const confidencePct =
        typeof data.confidence === 'number'
          ? `${Math.round(data.confidence * 100)}%`
          : null;

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.answer || 'I processed your request.',
          actions: Array.isArray(data.actions) ? data.actions : [],
          meta: {
            intent: data.intent,
            confidence: confidencePct,
            source: data.source,
          },
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: err.response?.data?.message || 'Sorry, I could not reach the HostelHub assistant right now.',
          actions: [],
          meta: null,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const quickPrompts = isAdmin ? ADMIN_PROMPTS : STUDENT_PROMPTS;

  return (
    <>
      {/* Floating Launcher Button */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open HostelHub AI Assistant"
          style={{
            position: 'fixed',
            right: '24px',
            bottom: '24px',
            zIndex: 950,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '12px 18px',
            borderRadius: '9999px',
            border: 'none',
            background: 'var(--primary-gradient)',
            color: '#ffffff',
            fontFamily: 'var(--font-sans)',
            fontSize: '0.9rem',
            fontWeight: 600,
            boxShadow: 'var(--primary-glow)',
            cursor: 'pointer',
            transition: 'transform 0.2s ease, box-shadow 0.2s ease',
          }}
        >
          <Sparkles size={18} />
          <span>AI Help</span>
        </button>
      )}

      {/* Assistant Drawer */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="HostelHub AI Assistant"
          style={{
            position: 'fixed',
            right: '24px',
            bottom: '24px',
            zIndex: 960,
            width: 'min(390px, calc(100vw - 32px))',
            height: 'min(540px, calc(100vh - 48px))',
            display: 'flex',
            flexDirection: 'column',
            background: 'var(--bg-surface)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-lg)',
            boxShadow: 'var(--shadow-xl)',
            overflow: 'hidden',
          }}
        >
          {/* Header */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '14px 16px',
              background: '#0b1221',
              borderBottom: '2px solid #E42127',
              color: '#ffffff',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '34px',
                  height: '34px',
                  borderRadius: '10px',
                  background: 'rgba(255,255,255,0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Sparkles size={18} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.95rem', lineHeight: 1.2 }}>
                  HostelHub Assistant
                </div>
                <div style={{ fontSize: '0.72rem', opacity: 0.9 }}>
                  Smart Routing • pplx-decider-v1.3
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close AI Assistant"
              style={{
                background: 'rgba(255,255,255,0.18)',
                border: 'none',
                borderRadius: '8px',
                color: '#ffffff',
                width: '30px',
                height: '30px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
              }}
            >
              <X size={16} />
            </button>
          </div>

          {/* Quick Prompts */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '6px',
              padding: '10px 14px',
              borderBottom: '1px solid var(--border-subtle)',
              background: 'var(--bg-secondary)',
            }}
          >
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => sendMessage(prompt)}
                disabled={isLoading}
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 500,
                  padding: '5px 10px',
                  borderRadius: '9999px',
                  border: '1px solid var(--border-color)',
                  background: 'var(--bg-surface)',
                  color: 'var(--text-secondary)',
                  cursor: isLoading ? 'not-allowed' : 'pointer',
                }}
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Messages */}
          <div
            style={{
              flex: 1,
              overflowY: 'auto',
              padding: '14px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
              background: 'var(--bg-primary)',
            }}
          >
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: isUser ? 'flex-end' : 'flex-start',
                    gap: '4px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '8px',
                      maxWidth: '90%',
                      flexDirection: isUser ? 'row-reverse' : 'row',
                    }}
                  >
                    <div
                      style={{
                        width: '26px',
                        height: '26px',
                        borderRadius: '50%',
                        flexShrink: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: isUser ? 'var(--primary-100)' : 'var(--bg-surface)',
                        color: isUser ? 'var(--primary-700)' : 'var(--primary-600)',
                        border: '1px solid var(--border-color)',
                      }}
                    >
                      {isUser ? <UserIcon size={14} /> : <Bot size={14} />}
                    </div>
                    <div
                      style={{
                        padding: '10px 12px',
                        borderRadius: isUser ? '14px 4px 14px 14px' : '4px 14px 14px 14px',
                        background: isUser ? 'var(--primary-600)' : 'var(--bg-surface)',
                        color: isUser ? '#ffffff' : 'var(--text-primary)',
                        border: isUser ? 'none' : '1px solid var(--border-color)',
                        fontSize: '0.84rem',
                        lineHeight: 1.45,
                        boxShadow: 'var(--shadow-xs)',
                      }}
                    >
                      {renderFormattedText(msg.text)}

                      {Array.isArray(msg.actions) && msg.actions.length > 0 && (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '8px' }}>
                          {msg.actions.map((action) => (
                            <button
                              key={action.label}
                              type="button"
                              onClick={() => {
                                navigate(action.path);
                                setIsOpen(false);
                              }}
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '4px',
                                fontSize: '0.74rem',
                                fontWeight: 600,
                                padding: '4px 9px',
                                borderRadius: '8px',
                                border: '1px solid var(--primary-200)',
                                background: 'var(--primary-50)',
                                color: 'var(--primary-700)',
                                cursor: 'pointer',
                              }}
                            >
                              {action.label}
                              <ArrowRight size={12} />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  {msg.meta?.intent && (
                    <span
                      style={{
                        fontSize: '0.67rem',
                        color: 'var(--text-muted)',
                        marginLeft: '34px',
                      }}
                    >
                      intent: {msg.meta.intent}
                      {msg.meta.confidence ? ` (${msg.meta.confidence})` : ''} •{' '}
                      {msg.meta.source === 'nvidia-decider' ? 'NVIDIA Decider' : 'local router'}
                    </span>
                  )}
                </div>
              );
            })}

            {isLoading && (
              <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', paddingLeft: '34px' }}>
                Routing your request...
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '10px 12px',
              borderTop: '1px solid var(--border-color)',
              background: 'var(--bg-surface)',
            }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about fees, rooms, or an issue..."
              className="form-input"
              style={{ flex: 1, padding: '8px 12px', fontSize: '0.85rem' }}
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              aria-label="Send message"
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                border: 'none',
                background: 'var(--primary-600)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: isLoading || !input.trim() ? 'not-allowed' : 'pointer',
                opacity: isLoading || !input.trim() ? 0.6 : 1,
                flexShrink: 0,
              }}
            >
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
    </>
  );
};

export default AiAssistantWidget;
