/**
 * ChatWindow — Renders the message list.
 *
 * Anti-Gravity Patterns:
 * 1. FRAMER MOTION: Each message animates in (y: 20 → 0, opacity: 0 → 1)
 * 2. AUTO-SCROLL: Smooth scroll to bottom on new messages
 * 3. LAZY RENDERING: Only renders last N messages (via useVirtualScroll)
 *    "Load older messages" button appears at the top
 */

import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import MessageBubble from './MessageBubble';
import SkeletonBubble from './SkeletonBubble';
import { useVirtualScroll } from '../hooks/useVirtualScroll';

const SUGGESTIONS = [
  'What does chest pain radiating to the arm indicate?',
  'Analyze this X-ray scan for abnormalities',
  'Interpret my blood glucose report',
  'What are the symptoms of a pulmonary embolism?',
];

const messageVariants = {
  hidden: { opacity: 0, y: 18, scale: 0.98 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.28, ease: [0.25, 0.46, 0.45, 0.94] },
  },
  exit: { opacity: 0, transition: { duration: 0.15 } },
};

export default function ChatWindow({ messages, onSuggestion }) {
  const bottomRef = useRef(null);
  const { visibleMessages, hasMore, loadMore } = useVirtualScroll(messages);

  // Anti-Gravity: smooth auto-scroll to bottom on new messages
  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages.length]);

  // Empty state
  if (messages.length === 0) {
    return (
      <div className="chat-window">
        <div className="empty-state">
          <div className="empty-state-icon">🧬</div>
          <h2>Med-Agent-X</h2>
          <p>
            Your multi-specialist clinical AI. Ask about symptoms, upload a scan for
            radiology analysis, or share a lab report for pathology review.
          </p>
          <div className="empty-state-chips">
            {SUGGESTIONS.map((s, i) => (
              <button
                key={i}
                className="empty-chip"
                onClick={() => onSuggestion(s)}
                id={`suggestion-chip-${i}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
        <div ref={bottomRef} />
      </div>
    );
  }

  return (
    <div className="chat-window" id="chat-window">
      {/* Load older messages button — Anti-Gravity lazy loading */}
      {hasMore && (
        <div className="load-more-sentinel">
          <button className="btn-load-more" onClick={loadMore} id="btn-load-more">
            ↑ Load older messages
          </button>
        </div>
      )}

      <AnimatePresence initial={false}>
        {visibleMessages.map(msg => {
          if (msg.role === 'skeleton') {
            return (
              <motion.div
                key="skeleton"
                variants={messageVariants}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                <SkeletonBubble />
              </motion.div>
            );
          }

          return (
            <motion.div
              key={msg.id}
              variants={messageVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              layout
            >
              <MessageBubble message={msg} />
            </motion.div>
          );
        })}
      </AnimatePresence>

      {/* Scroll anchor */}
      <div ref={bottomRef} style={{ height: 1 }} />
    </div>
  );
}
