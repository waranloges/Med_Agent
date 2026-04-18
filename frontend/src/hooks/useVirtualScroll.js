/**
 * useVirtualScroll — Anti-Gravity Lazy Rendering hook.
 *
 * Only renders the last `visibleCount` messages.
 * When the user scrolls to the top, older messages load in batches.
 * This keeps the DOM lean even with 100+ messages.
 */

import { useState, useCallback } from 'react';

const PAGE_SIZE = 10;

export function useVirtualScroll(messages) {
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // The slice of messages actually rendered
  const start = Math.max(0, messages.length - visibleCount);
  const visibleMessages = messages.slice(start);
  const hasMore = start > 0;

  const loadMore = useCallback(() => {
    setVisibleCount(prev => prev + PAGE_SIZE);
  }, []);

  // Reset when messages are cleared
  const resetScroll = useCallback(() => {
    setVisibleCount(PAGE_SIZE);
  }, []);

  return { visibleMessages, hasMore, loadMore, resetScroll };
}
