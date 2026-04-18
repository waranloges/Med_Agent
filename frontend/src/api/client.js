/**
 * API Client — wraps all fetch calls to the FastAPI backend.
 * Vite proxy forwards /chat → http://localhost:8000
 */

const BASE = '';  // Vite proxy handles it

/**
 * Send a message to the /chat endpoint.
 * @param {Object} params
 * @param {string} params.prompt
 * @param {string} params.threadId
 * @param {File|null} params.file  — raw File object (NOT base64)
 * @returns {Promise<{status, thread_id, response}>}
 */
export async function sendMessage({ prompt, threadId = 'default', file = null }) {
  const formData = new FormData();
  formData.append('prompt', prompt);
  formData.append('thread_id', threadId);
  if (file) {
    formData.append('file', file);
  }

  const res = await fetch(`${BASE}/chat`, {
    method: 'POST',
    body: formData,
    // Do NOT set Content-Type — browser sets it automatically with boundary
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(errBody.detail || `HTTP ${res.status}`);
  }

  return res.json();
}

/**
 * Reset chat memory for a given thread.
 * @param {string} threadId
 */
export async function resetChat(threadId = 'default') {
  const res = await fetch(`${BASE}/chat/reset?thread_id=${encodeURIComponent(threadId)}`, {
    method: 'DELETE',
  });

  if (!res.ok) {
    throw new Error(`Reset failed: HTTP ${res.status}`);
  }

  return res.json();
}

/**
 * Login user
 * @param {string} username
 * @param {string} password
 */
export async function loginRequest(username, password) {
  const formData = new URLSearchParams();
  formData.append('username', username);
  formData.append('password', password);

  const res = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: formData.toString()
  });

  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const errBody = await res.json();
      detail = errBody.detail || detail;
    } catch (e) {}
    throw new Error(detail);
  }

  return res.json();
}

/**
 * Signup user
 * @param {string} username
 * @param {string} password
 * @param {object} details
 */
export async function signupRequest(username, password, details = {}) {
  const formData = new URLSearchParams();
  formData.append('username', username);
  formData.append('password', password);
  formData.append('first_name', details.first_name || '');
  formData.append('last_name', details.last_name || '');
  formData.append('age', details.age || '');
  formData.append('gender', details.gender || '');

  const res = await fetch(`${BASE}/auth/signup`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: formData.toString()
  });

  if (!res.ok) {
    let detail = `HTTP ${res.status}`;
    try {
      const errBody = await res.json();
      detail = errBody.detail || detail;
    } catch (e) {}
    throw new Error(detail);
  }

  return res.json();
}

/**
 * Fetch patient lab reports
 * @param {string} threadId
 */
export async function getReports(threadId) {
  const res = await fetch(`${BASE}/chat/reports?thread_id=${encodeURIComponent(threadId)}`, {
    method: 'GET'
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch reports: HTTP ${res.status}`);
  }

  return res.json();
}

/**
 * Delete a specific patient lab report
 * @param {string} threadId
 * @param {string} reportId
 */
export async function deleteReportRequest(threadId, reportId) {
  const res = await fetch(`${BASE}/chat/reports/${encodeURIComponent(reportId)}?thread_id=${encodeURIComponent(threadId)}`, {
    method: 'DELETE'
  });

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(errBody.detail || `HTTP ${res.status}`);
  }

  return res.json();
}
