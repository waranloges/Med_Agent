/**
 * InputBar — Auto-growing textarea with file attachment support.
 *
 * - Enter = send, Shift+Enter = newline
 * - File attachment triggers a hidden <input type="file">
 * - Shows a FilePreview chip when a file is selected
 * - Send button is disabled while AI is loading (no double-send)
 */

import { useRef, useState, useCallback, useEffect } from 'react';
import FilePreview from './FilePreview';

export default function InputBar({ onSubmit, isLoading, onSuggest }) {
  const [text, setText] = useState('');
  const [file, setFile] = useState(null);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);

  // Auto-resize textarea
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 140)}px`;
  }, [text]);

  const handleSend = useCallback(() => {
    if (isLoading) return;
    if (!text.trim() && !file) return;

    onSubmit({ prompt: text.trim(), file });
    setText('');
    setFile(null);
    // Reset textarea height
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  }, [text, file, isLoading, onSubmit]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) setFile(selected);
    // Reset input so same file can be re-selected
    e.target.value = '';
  };

  const handleChipClick = (suggestion) => {
    setText(suggestion);
    textareaRef.current?.focus();
  };

  return (
    <div className="input-area">
      {/* File preview chip */}
      {file && (
        <FilePreview file={file} onRemove={() => setFile(null)} />
      )}

      <div className="input-bar">
        <textarea
          ref={textareaRef}
          className="chat-textarea"
          placeholder="Describe symptoms, ask a clinical question, or upload a scan…"
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          disabled={isLoading}
          id="chat-input"
        />

        <div className="input-actions">
          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            style={{ display: 'none' }}
            onChange={handleFileChange}
            id="file-attach-input"
          />

          <button
            className="btn-attach"
            title="Attach medical scan or lab report"
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading}
            id="btn-attach-file"
          >
            📎
          </button>

          <button
            className="btn-send"
            onClick={handleSend}
            disabled={isLoading || (!text.trim() && !file)}
            title="Send message"
            id="btn-send-message"
          >
            {isLoading ? '⏳' : '↑'}
          </button>
        </div>
      </div>

      <p className="input-hint">
        Enter to send &nbsp;·&nbsp; Shift+Enter for newline &nbsp;·&nbsp; Attach JPEG/PNG scans
      </p>
    </div>
  );
}
