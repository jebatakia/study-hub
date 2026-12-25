import api from './axios';

export const listSpaces = (params) => api.get('/spaces', { params }).then((r) => r.data.spaces);
export const getSpace = (id) => api.get(`/spaces/${id}`).then((r) => r.data);
export const getAvailability = (id, params) => api.get(`/spaces/${id}/availability`, { params }).then((r) => r.data);
export const createSpace = (data) => api.post('/spaces', data).then((r) => r.data.space);
export const updateSpace = (id, data) => api.put(`/spaces/${id}`, data).then((r) => r.data.space);
export const deleteSpace = (id) => api.delete(`/spaces/${id}`).then((r) => r.data);
export const listMySpaces = () => api.get('/provider/spaces').then((r) => r.data.spaces);

export const addSeat = (spaceId, data) => api.post(`/spaces/${spaceId}/seats`, data).then((r) => r.data.seat);
export const updateSeat = (id, data) => api.put(`/seats/${id}`, data).then((r) => r.data.seat);
export const deleteSeat = (id, force = false) =>
  api.delete(`/seats/${id}`, { params: force ? { force: 'true' } : {} }).then((r) => r.data);

export const listReviews = (spaceId) => api.get(`/spaces/${spaceId}/reviews`).then((r) => r.data.reviews);
export const reviewEligibility = (spaceId) => api.get(`/spaces/${spaceId}/reviews/eligibility`).then((r) => r.data);
export const createReview = (spaceId, data) => api.post(`/spaces/${spaceId}/reviews`, data).then((r) => r.data.review);
export const updateReview = (id, data) => api.put(`/reviews/${id}`, data).then((r) => r.data.review);
export const deleteReview = (id) => api.delete(`/reviews/${id}`).then((r) => r.data);
