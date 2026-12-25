import api from './axios';

export const getStats = () => api.get('/admin/stats').then((r) => r.data);
export const listUsers = (params) => api.get('/admin/users', { params }).then((r) => r.data.users);
export const deactivateUser = (id) => api.patch(`/admin/users/${id}/deactivate`).then((r) => r.data.user);
export const activateUser = (id) => api.patch(`/admin/users/${id}/activate`).then((r) => r.data.user);
export const listAllReviews = () => api.get('/admin/reviews').then((r) => r.data.reviews);
