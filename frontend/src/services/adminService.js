import { apiClient } from './api';

let inMemoryCsrfToken = '';
let unauthorizedHandler = null;

export function registerAdminUnauthorizedHandler(handler) {
  unauthorizedHandler = typeof handler === 'function' ? handler : null;
  return () => {
    if (unauthorizedHandler === handler) {
      unauthorizedHandler = null;
    }
  };
}

export function setAdminCsrfToken(token) {
  inMemoryCsrfToken = typeof token === 'string' ? token : '';
}

export function getAdminCsrfToken() {
  return inMemoryCsrfToken;
}

export async function adminApiClient(endpoint, options = {}) {
  const method = String(options.method || 'GET').toUpperCase();
  const isStateChanging = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method);
  const needsCsrf = isStateChanging && endpoint !== '/admin/auth/login';

  const headers = {
    ...(options.headers || {}),
  };

  if (needsCsrf && inMemoryCsrfToken) {
    headers['X-CSRF-Token'] = inMemoryCsrfToken;
  }

  try {
    return await apiClient(endpoint, {
      ...options,
      method,
      credentials: 'include',
      headers,
      timeout: options.timeout || 10000,
    });
  } catch (err) {
    if (
      Number(err?.status) === 401 &&
      !String(endpoint || '').startsWith('/admin/auth/') &&
      unauthorizedHandler
    ) {
      unauthorizedHandler();
    }
    throw err;
  }
}

/* --- Auth & Overview --- */
export async function loginAdminRequest({ email, password }) {
  const response = await adminApiClient('/admin/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });

  if (response?.data?.csrfToken) {
    setAdminCsrfToken(response.data.csrfToken);
  }
  return response?.data || null;
}

export async function fetchCurrentAdminRequest() {
  const response = await adminApiClient('/admin/auth/me', {
    method: 'GET',
  });

  if (response?.data?.csrfToken) {
    setAdminCsrfToken(response.data.csrfToken);
  }
  return response?.data || null;
}

export async function logoutAdminRequest() {
  try {
    await adminApiClient('/admin/auth/logout', {
      method: 'POST',
    });
  } finally {
    setAdminCsrfToken('');
  }
}

export async function changeAdminPasswordRequest({ currentPassword, newPassword }) {
  const response = await adminApiClient('/admin/auth/change-password', {
    method: 'POST',
    body: JSON.stringify({ currentPassword, newPassword }),
  });

  if (response?.data?.csrfToken) {
    setAdminCsrfToken(response.data.csrfToken);
  }
  return response?.data || null;
}

export async function revokeAllAdminSessionsRequest() {
  try {
    await adminApiClient('/admin/auth/revoke-all', {
      method: 'POST',
    });
  } finally {
    setAdminCsrfToken('');
  }
}

export async function fetchAdminOverviewRequest() {
  const response = await adminApiClient('/admin/overview', {
    method: 'GET',
  });
  return response?.data || null;
}

/* --- Profile & Resume --- */
export async function fetchAdminProfile() {
  const res = await adminApiClient('/admin/profile', { method: 'GET' });
  return res?.data || null;
}

export async function saveAdminProfile(payload) {
  const res = await adminApiClient('/admin/profile', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return res?.data || null;
}

export async function fetchAdminResume() {
  const res = await adminApiClient('/admin/resume', { method: 'GET' });
  return res?.data || null;
}

export async function saveAdminResume(payload) {
  const res = await adminApiClient('/admin/resume', {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return res?.data || null;
}

/* --- Projects --- */
export async function fetchAdminProjects() {
  const res = await adminApiClient('/admin/projects', { method: 'GET' });
  return res?.data || [];
}

export async function createAdminProject(payload) {
  const res = await adminApiClient('/admin/projects', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res?.data || null;
}

export async function updateAdminProject(id, payload, { partial = false } = {}) {
  const res = await adminApiClient(`/admin/projects/${encodeURIComponent(id)}`, {
    method: partial ? 'PATCH' : 'PUT',
    body: JSON.stringify(payload),
  });
  return res?.data || null;
}

export async function deleteAdminProject(id) {
  return adminApiClient(`/admin/projects/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

/* --- Generic Collection Helpers (skills | education | experience | achievements) --- */
export async function fetchAdminCollection(resource) {
  const res = await adminApiClient(`/admin/${resource}`, { method: 'GET' });
  return res?.data || [];
}

export async function createAdminCollectionItem(resource, payload) {
  const res = await adminApiClient(`/admin/${resource}`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res?.data || null;
}

export async function updateAdminCollectionItem(resource, id, payload, { partial = false } = {}) {
  const res = await adminApiClient(`/admin/${resource}/${encodeURIComponent(id)}`, {
    method: partial ? 'PATCH' : 'PUT',
    body: JSON.stringify(payload),
  });
  return res?.data || null;
}

export async function deleteAdminCollectionItem(resource, id) {
  return adminApiClient(`/admin/${resource}/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

/* --- Inbox & Ratings --- */
export async function fetchAdminContacts() {
  const res = await adminApiClient('/admin/contacts', { method: 'GET' });
  return res?.data || [];
}

export async function updateAdminContactStatus(id, status) {
  const res = await adminApiClient(`/admin/contacts/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
  return res?.data || null;
}

export async function deleteAdminContact(id) {
  return adminApiClient(`/admin/contacts/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export async function fetchAdminRatings() {
  const res = await adminApiClient('/admin/ratings', { method: 'GET' });
  return res?.data || [];
}

export async function updateAdminRatingModeration(id, moderationStatus) {
  const res = await adminApiClient(`/admin/ratings/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ moderationStatus }),
  });
  return res?.data || null;
}

export async function deleteAdminRating(id) {
  return adminApiClient(`/admin/ratings/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
