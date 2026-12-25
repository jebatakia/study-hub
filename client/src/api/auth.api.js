import api from './axios';

export const login = (data) => api.post('/auth/login', data).then((r) => r.data);
export const register = (data) => api.post('/auth/register', data).then((r) => r.data);
export const getMe = () => api.get('/users/me').then((r) => r.data.user);
export const updateMe = (data) => api.put('/users/me', data).then((r) => r.data);
