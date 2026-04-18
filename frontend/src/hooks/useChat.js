/**
 * useChat — Core chat state management hook.
 *
 * Anti-Gravity Patterns implemented here:
 * 1. OPTIMISTIC UI: User message is pushed immediately before fetch resolves.
 * 2. BLOB URL STATE: File is stored as a temporary object URL, NOT as base64.
 *    The raw File object is passed to the API. This keeps state lean.
 */

import { useReducer, useCallback, useRef } from 'react';
import { sendMessage, resetChat as apiReset } from '../api/client';

// ─── State Shape ────────────────────────────────────────────────────────────
// message: { id, role: 'user'|'ai', content, blobUrl?, status: 'ok'|'error'|'optimistic', time, agentType? }

const initialState = {
  messages: [],
  isLoading: false,
  error: null,
};

// ─── Reducer ─────────────────────────────────────────────────────────────────
function reducer(state, action) {
  switch (action.type) {
    case 'ADD_USER_MSG':
      return {
        ...state,
        messages: [...state.messages, action.payload],
        isLoading: true,
        error: null,
      };

    case 'ADD_AI_MSG':
      return {
        ...state,
        // Remove any skeleton placeholder, then add real AI message
        messages: [
          ...state.messages.filter(m => m.id !== 'skeleton'),
          action.payload,
        ],
        isLoading: false,
      };

    case 'SET_ERROR': {
      // Mark the last user message as errored, remove skeleton
      const msgs = state.messages
        .filter(m => m.id !== 'skeleton')
        .map(m =>
          m.id === action.userMsgId ? { ...m, status: 'error' } : m
        );
      return { ...state, messages: msgs, isLoading: false, error: action.payload };
    }

    case 'ADD_SKELETON':
      return {
        ...state,
        messages: [
          ...state.messages,
          { id: 'skeleton', role: 'skeleton' },
        ],
      };

    case 'RESET':
      return initialState;

    default:
      return state;
  }
}

// ─── Agent Type Detection ────────────────────────────────────────────────────
function detectAgent(responseText) {
  if (!responseText) return 'primary';
  const upper = responseText.toUpperCase();
  if (upper.startsWith('RADIOLOGY:')) return 'radiologist';
  if (upper.startsWith('PATHOLOGY:')) return 'pathologist';
  return 'primary';
}

// ─── Hook ─────────────────────────────────────────────────────────────────────
export function useChat(threadId = 'default') {
  const [state, dispatch] = useReducer(reducer, initialState);
  const blobUrlsRef = useRef(new Set()); // Track all created blob URLs for cleanup

  const submit = useCallback(async ({ prompt, file }) => {
    if (!prompt.trim() && !file) return;

    // 1. Create blob URL if image provided (Anti-Gravity: no base64 in state)
    let blobUrl = null;
    if (file) {
      blobUrl = URL.createObjectURL(file);
      blobUrlsRef.current.add(blobUrl);
    }

    const userMsgId = `user-${Date.now()}`;

    // 2. OPTIMISTIC: push user message immediately
    dispatch({
      type: 'ADD_USER_MSG',
      payload: {
        id: userMsgId,
        role: 'user',
        content: prompt,
        blobUrl,
        status: 'optimistic',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    });

    // 3. Show skeleton while AI responds (Anti-Gravity: Shimmer)
    dispatch({ type: 'ADD_SKELETON' });

    try {
      // 4. Fire actual API request — pass raw File, NOT bytes/base64
      const data = await sendMessage({ prompt, threadId, file });

      const agentType = detectAgent(data.response);

      // 5. Replace skeleton with real AI response
      dispatch({
        type: 'ADD_AI_MSG',
        payload: {
          id: `ai-${Date.now()}`,
          role: 'ai',
          content: data.response,
          agentType,
          status: 'ok',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      });

    } catch (err) {
      dispatch({
        type: 'SET_ERROR',
        payload: err.message,
        userMsgId,
      });
    }
  }, [threadId]);

  const reset = useCallback(async () => {
    // Revoke all blob URLs on reset
    blobUrlsRef.current.forEach(url => URL.revokeObjectURL(url));
    blobUrlsRef.current.clear();

    try {
      await apiReset(threadId);
    } catch (e) {
      console.warn('Reset API failed (continuing locally):', e.message);
    }
    dispatch({ type: 'RESET' });
  }, [threadId]);

  return {
    messages: state.messages,
    isLoading: state.isLoading,
    error: state.error,
    submit,
    reset,
  };
}
