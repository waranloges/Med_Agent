/**
 * App.jsx — Root component. Assembles the full layout.
 */

import { useState, useCallback, useEffect } from 'react';
import Sidebar from './components/Sidebar'; // No longer used but kept for ref
import ChatWindow from './components/ChatWindow';
import InputBar from './components/InputBar';
import AuthScreen from './components/AuthScreen';
import ReportDashboard from './components/ReportDashboard';
import { useChat } from './hooks/useChat';

export default function App() {
  const [user, setUser] = useState(null);

  // Initialize threadId only when user exists
  const [threadId, setThreadId] = useState('default');

  const [activeTab, setActiveTab] = useState('chat');

  // Keep thread synced with user profile change
  useEffect(() => {
    if (user && user.thread_id) {
      setThreadId(user.thread_id);
    }
  }, [user]);

  const { messages, isLoading, error, submit, reset } = useChat(threadId);

  const handleSuggestion = useCallback((text) => {
    submit({ prompt: text, file: null });
  }, [submit]);

  const handleReset = useCallback(async () => {
    await reset();
  }, [reset]);

  if (!user) {
    return <AuthScreen onAuthSuccess={setUser} />;
  }

  return (
    <div className="app-layout">
      {/* ── Sidebar Removed ── */}

      {/* ── Main Chat Area ── */}
      <main className="chat-main">
        {/* Header */}
        <header className="chat-header">
          <div className="chat-header-title">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 24, lineHeight: 1 }}>🧬</span>
              <h1 style={{ margin: 0, color: '#064e3b', fontSize: 18, fontWeight: 700, letterSpacing: '-0.3px' }}>Med-Agent-X</h1>
            </div>
            <div style={{ padding: '0 8px', color: 'var(--color-border)' }}>|</div>
            <div style={{ display: 'flex', gap: '4px', background: '#f1f5f9', padding: '4px', borderRadius: '8px' }}>
              <button 
                onClick={() => setActiveTab('chat')}
                style={{ 
                  background: activeTab === 'chat' ? '#ffffff' : 'transparent', 
                  border: 'none', padding: '6px 14px', borderRadius: '6px', 
                  fontSize: 13, fontWeight: 600, cursor: 'pointer',
                  color: activeTab === 'chat' ? '#0f172a' : '#64748b',
                  boxShadow: activeTab === 'chat' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                  transition: 'all 0.2s'
                }}>
                Chat Assistant
              </button>
              <button 
                onClick={() => setActiveTab('reports')}
                style={{ 
                  background: activeTab === 'reports' ? '#ffffff' : 'transparent', 
                  border: 'none', padding: '6px 14px', borderRadius: '6px', 
                  fontSize: 13, fontWeight: 600, cursor: 'pointer',
                  color: activeTab === 'reports' ? '#0f172a' : '#64748b',
                  boxShadow: activeTab === 'reports' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                  transition: 'all 0.2s'
                }}>
                Lab Records
              </button>
            </div>
            
            <div className="live-indicator" style={{ marginLeft: 6 }}>
              <div className="live-dot" />
              LangGraph Active
            </div>
          </div>
          <div style={{ fontSize: 13, color: 'var(--color-text-dim)', display: 'flex', alignItems: 'center' }}>
            Logged in as <strong style={{ color: 'var(--color-accent)', marginLeft: 4 }}>{user.username}</strong>
            
            {activeTab === 'chat' && (
              <button
                onClick={handleReset}
                title="Clear the conversation screen"
                style={{
                  marginLeft: 16, background: 'transparent', border: '1px solid #cbd5e1', 
                  color: '#64748b', padding: '4px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: 11,
                  transition: 'all 0.2s', display: 'flex', alignItems: 'center', gap: 4
                }}
                onMouseOver={e => { e.target.style.borderColor = '#94a3b8'; e.target.style.color = '#475569'; }}
                onMouseOut={e => { e.target.style.borderColor = '#cbd5e1'; e.target.style.color = '#64748b'; }}
              >
                <span>↺</span> Clear Chat
              </button>
            )}

            <button
              onClick={() => setUser(null)}
              style={{
                marginLeft: 10, background: 'transparent', border: '1px solid var(--color-border)',
                color: 'var(--color-text-muted)', padding: '4px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: 11
              }}
            >
              Logout
            </button>
          </div>
        </header>

        {/* Error Banner */}
        {error && (
          <div
            style={{
              padding: '10px 24px',
              background: 'var(--color-error-dim)',
              borderBottom: '1px solid rgba(239,68,68,0.3)',
              fontSize: 13,
              color: 'var(--color-error)',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            ⚠️ &nbsp;{error}
          </div>
        )}

        {activeTab === 'chat' ? (
          <>
            <ChatWindow
              messages={messages}
              onSuggestion={handleSuggestion}
            />
            <InputBar
              onSubmit={submit}
              isLoading={isLoading}
            />
          </>
        ) : (
          <ReportDashboard threadId={threadId} />
        )}
      </main>
    </div>
  );
}
