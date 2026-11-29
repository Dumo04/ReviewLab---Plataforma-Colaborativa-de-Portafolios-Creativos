import api from './api';

const clearSession = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
};

const readSession = () => {
  const token = localStorage.getItem('token');
  const storedUser = localStorage.getItem('user');

  if (!token || !storedUser) {
    clearSession();
    return null;
  }

  try {
    const parts = token.split('.');
    if (parts.length !== 3 || !parts.every(part => /^[A-Za-z0-9_-]+$/.test(part))) {
      throw new Error('Invalid token format');
    }

    const header = JSON.parse(atob(parts[0].replace(/-/g, '+').replace(/_/g, '/')));
    const payload = JSON.parse(atob(parts[1].replace(/-/g, '+').replace(/_/g, '/')));
    const user = JSON.parse(storedUser);

    if (typeof header?.alg !== 'string' || header.alg === 'none') {
      throw new Error('Invalid token algorithm');
    }

    if (!Number.isFinite(payload?.exp) || payload.exp * 1000 <= Date.now()) {
      throw new Error('Expired or invalid token');
    }

    if (!user || !Number.isInteger(user.id) || user.id <= 0 ||
        typeof user.name !== 'string' || typeof user.email !== 'string') {
      throw new Error('Invalid stored user');
    }

    return user;
  } catch {
    clearSession();
    return null;
  }
};

export const authService = {
  register: async (name, email, password) => {
    const response = await api.post('/auth/register', { name, email, password });
    return response.data;
  },

  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  },

  logout: clearSession,

  getCurrentUser: readSession,

  isAuthenticated: () => readSession() !== null
};
