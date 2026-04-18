/**
 * FilePreview — Shows a chip with image thumbnail + filename.
 * Uses the blob URL created from the File object (no base64).
 */

import { useEffect, useState } from 'react';

export default function FilePreview({ file, onRemove }) {
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => {
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url); // Clean up on unmount
  }, [file]);

  if (!file) return null;

  return (
    <div className="file-preview-chip">
      {previewUrl && (
        <img src={previewUrl} alt="preview" className="file-preview-thumb" />
      )}
      <span className="file-preview-name" title={file.name}>
        📷 {file.name}
      </span>
      <button
        className="file-preview-remove"
        onClick={onRemove}
        title="Remove file"
        id="btn-remove-file"
      >
        ✕
      </button>
    </div>
  );
}
