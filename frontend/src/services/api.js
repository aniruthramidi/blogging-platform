const API_BASE = '/api';

async function fetchAPI(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...(options.headers || {})
  };

  const config = {
    ...options,
    headers
  };

  if (options.body && typeof options.body === 'object') {
    config.body = JSON.stringify(options.body);
  }

  const response = await fetch(`${API_BASE}${endpoint}`, config);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const errorMessage = data?.error?.message || 'An unexpected error occurred';
    const errorDetails = data?.error?.details || null;
    const error = new Error(errorMessage);
    error.statusCode = response.status;
    error.details = errorDetails;
    throw error;
  }

  return data;
}

export const api = {
  // Auth API
  register: (body) => fetchAPI('/auth/register', { method: 'POST', body }),
  login: (body) => fetchAPI('/auth/login', { method: 'POST', body }),
  getProfile: () => fetchAPI('/auth/me'),

  // Posts API
  getPosts: (params = {}) => {
    const query = new URLSearchParams();
    if (params.page) query.set('page', params.page);
    if (params.limit) query.set('limit', params.limit);
    if (params.search) query.set('search', params.search);
    if (params.tag) query.set('tag', params.tag);
    return fetchAPI(`/posts?${query.toString()}`);
  },
  getPost: (id) => fetchAPI(`/posts/${id}`),
  createPost: (body) => fetchAPI('/posts', { method: 'POST', body }),
  updatePost: (id, body) => fetchAPI(`/posts/${id}`, { method: 'PUT', body }),
  deletePost: (id) => fetchAPI(`/posts/${id}`, { method: 'DELETE' }),

  // Comments API
  getComments: (postId) => fetchAPI(`/posts/${postId}/comments`),
  addComment: (postId, body) => fetchAPI(`/posts/${postId}/comments`, { method: 'POST', body }),
  deleteComment: (postId, commentId) => fetchAPI(`/posts/${postId}/comments/${commentId}`, { method: 'DELETE' }),

  // Health API
  getHealth: () => fetchAPI('/../health')
};
