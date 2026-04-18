/**
 * Sidebar — Thread management + Agent pipeline diagram.
 */

export default function Sidebar({ threadId, onThreadChange, onReset, messageCount }) {
  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <span className="sidebar-logo-icon">🧬</span>
          <span className="sidebar-logo-text">Med-Agent-X</span>
        </div>
        <div className="sidebar-subtitle">Clinical AI — Phase 2</div>
      </div>

      {/* Stats */}
      <div className="sidebar-section">
        <div className="sidebar-section-title">Session Stats</div>
        <div style={{ fontSize: 13, color: 'var(--color-text-muted)', lineHeight: 1.8 }}>
          <div>
            <span style={{ color: 'var(--color-accent)' }}>{Math.floor(messageCount / 2)}</span>
            &nbsp; exchanges
          </div>
          <div>
            <span style={{ color: 'var(--color-accent)' }}>{messageCount}</span>
            &nbsp; total messages
          </div>
        </div>
      </div>

      {/* Agent Pipeline Diagram */}
      <div className="sidebar-section">
        <div className="sidebar-section-title">Agent Pipeline</div>
        <div className="pipeline-diagram">
          <div
            style={{
              fontSize: 11,
              color: 'var(--color-text-dim)',
              marginBottom: 4,
              textAlign: 'center',
            }}
          >
            USER INPUT
          </div>
          <div className="pipeline-arrow">↓</div>

          <div style={{ display: 'flex', gap: 6, alignItems: 'center', width: '100%' }}>
            <div className="pipeline-node pipeline-node-radio" style={{ flex: 1, justifyContent: 'center' }}>
              🫁 Radiologist
            </div>
            <div className="pipeline-or">or</div>
            <div className="pipeline-node pipeline-node-path" style={{ flex: 1, justifyContent: 'center' }}>
              🧪 Pathologist
            </div>
          </div>

          <div className="pipeline-arrow">↓</div>
          <div className="pipeline-node pipeline-node-care" style={{ justifyContent: 'center' }}>
            🩺 Primary Care
          </div>
          <div className="pipeline-arrow">↓</div>
          <div
            style={{
              fontSize: 11,
              color: 'var(--color-text-dim)',
              textAlign: 'center',
            }}
          >
            RESPONSE
          </div>
        </div>
      </div>

      {/* Model Info */}
      <div className="sidebar-section">
        <div className="sidebar-section-title">Models</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {[
            { label: 'Text', model: 'Llama 3.3 70B', provider: 'Groq', color: 'var(--color-agent-care)' },
            { label: 'Vision', model: 'Gemini 2.0 Flash', provider: 'OpenRouter', color: 'var(--color-agent-radio)' },
          ].map(m => (
            <div
              key={m.label}
              style={{
                padding: '8px 10px',
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-sm)',
              }}
            >
              <div style={{ fontSize: 10, color: 'var(--color-text-dim)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                {m.label}
              </div>
              <div style={{ fontSize: 13, color: '#0f172a', fontWeight: 600, marginTop: 2 }}>
                {m.model}
              </div>
              <div style={{ fontSize: 11, color: 'var(--color-text-dim)' }}>{m.provider}</div>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
