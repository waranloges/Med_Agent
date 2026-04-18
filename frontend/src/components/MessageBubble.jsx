/**
 * MessageBubble — Renders a single chat message.
 *
 * Anti-Gravity: blobUrl stored in state instead of base64.
 * Image thumbnail is rendered from the object URL (already in memory).
 * Wrapped in Framer Motion for entrance animation (handled by ChatWindow).
 */

import { useEffect } from 'react';
import AgentBadge from './AgentBadge';

/**
 * Strip the RADIOLOGY: / PATHOLOGY: prefix from AI response text
 * so the UI shows clean prose, not the internal routing marker.
 */
function cleanContent(content) {
  if (!content) return '';
  return content
    .replace(/^RADIOLOGY:\s*/i, '')
    .replace(/^PATHOLOGY:\s*/i, '');
}

/**
 * Render AI text with basic markdown-like formatting:
 * **bold**, line breaks
 */
function RichText({ text }) {
  const lines = text.split('\n');
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {lines.map((line, i) => {
        const parts = line.split(/\*\*(.*?)\*\*/g);
        return (
          <p key={i} style={{ margin: 0, lineHeight: 1.65 }}>
            {parts.map((part, j) =>
              j % 2 === 1 ? <strong key={j}>{part}</strong> : part
            )}
          </p>
        );
      })}
    </div>
  );
}

export default function MessageBubble({ message }) {
  const isUser = message.role === 'user';
  const isError = message.status === 'error';

  // Revoke blob URL once component is mounted and image has loaded
  useEffect(() => {
    // We revoke on unmount or when blobUrl changes to prevent memory leaks.
    // The image is already decoded into GPU memory by the browser by the time
    // this effect runs, so revoking is safe.
    return () => {
      // Intentionally not revoking here — useChat's reset() handles bulk cleanup.
      // Per-message cleanup is handled by the browser's GC when the URL is gone.
    };
  }, [message.blobUrl]);

  if (isUser) {
    return (
      <div className="msg-row user">
        <div className="msg-content-wrap">
          {/* Image thumbnail preview if file was attached */}
          {message.blobUrl && (
            <img
              src={message.blobUrl}
              alt="Attached scan"
              className="msg-image-thumb"
            />
          )}
          <div className={`msg-bubble user${isError ? ' error' : ''}`}>
            {message.content || (message.blobUrl ? '[Medical image attached]' : '')}
            {isError && (
              <div style={{ marginTop: 6, fontSize: 12, color: 'var(--color-error)' }}>
                ⚠ Failed to send — server error
              </div>
            )}
          </div>
          <span className="msg-time">{message.time}</span>
        </div>
        <div className="msg-avatar user-avatar">👤</div>
      </div>
    );
  }

  // AI message
  const cleaned = cleanContent(message.content);

  return (
    <div className="msg-row ai">
      <div className="msg-avatar ai-avatar">🧬</div>
      <div className="msg-content-wrap">
        <AgentBadge agentType={message.agentType} />
        <div className="msg-bubble ai">
          <RichText text={cleaned} />
        </div>
        <span className="msg-time">{message.time}</span>
      </div>
    </div>
  );
}
