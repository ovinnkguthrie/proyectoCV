const API_BASE_URL = '/api';
const TOKEN_KEY = 'jwt';

async function apiFetch(path, options = {}) {
  const headers = { Accept: 'application/json', ...(options.headers || {}) };
  if (options.body !== undefined && !(options.body instanceof FormData)) headers['Content-Type'] = 'application/json';
  const token = localStorage.getItem(TOKEN_KEY);
  if (token && options.auth !== false) headers.Authorization = `Bearer ${token}`;
  const { auth: _auth, ...fetchOptions } = options;
  const response = await fetch(`${API_BASE_URL}${path}`, { ...fetchOptions, headers });
  const payload = response.status === 204 ? null : await response.json().catch(() => null);
  if (response.status === 401 && token && window.location.pathname.endsWith('/admin.html')) {
    localStorage.removeItem(TOKEN_KEY);
    window.location.replace('/login.html');
  }
  if (!response.ok) {
    const error = new Error(payload?.message || `Error HTTP ${response.status}`);
    error.status = response.status;
    error.errors = payload?.errors || null;
    throw error;
  }
  return payload;
}

function showNotice(element, message, type = 'error') {
  if (!element) return;
  element.textContent = message;
  element.classList.toggle('success', type === 'success');
  element.hidden = false;
}

function makeElement(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}
