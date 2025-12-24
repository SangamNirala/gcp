import axios from 'axios';

// Use relative URL in production, localhost in development
const API_URL = import.meta.env.VITE_API_URL || 
  (import.meta.env.PROD ? '/api' : 'http://localhost:3000/api');

// Get or create user ID
const getUserId = () => {
  let userId = localStorage.getItem('adaptlearn_user_id');
  if (!userId) {
    userId = `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem('adaptlearn_user_id', userId);
  }
  return userId;
};

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add user ID to all requests
api.interceptors.request.use((config) => {
  config.headers['x-user-id'] = getUserId();
  return config;
});

export const topicsApi = {
  getAll: () => api.get('/topics'),
  getById: (id: string) => api.get(`/topics/${id}`),
};

export const sessionsApi = {
  start: (topicId: string, mode: 'learning' | 'socratic' = 'learning') =>
    api.post('/sessions/start', { topicId, mode }),
  end: (sessionId: string) => api.post(`/sessions/${sessionId}/end`),
  getHistory: (sessionId: string) => api.get(`/sessions/${sessionId}`),
};

export const conversationApi = {
  sendMessage: (sessionId: string, content: string) =>
    api.post('/conversation/message', { sessionId, content }),
};

export const profileApi = {
  get: () => api.get('/profile'),
  updatePreferences: (preferences: any) =>
    api.patch('/profile/preferences', preferences),
};

export { getUserId };
