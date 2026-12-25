import api from './axios';

export const createBooking = (data) => api.post('/bookings', data).then((r) => r.data.booking);
export const getBooking = (id) => api.get(`/bookings/${id}`).then((r) => r.data.booking);
export const myBookings = () => api.get('/bookings/me').then((r) => r.data);
export const cancelBooking = (id) => api.patch(`/bookings/${id}/cancel`).then((r) => r.data.booking);
export const checkIn = (id) => api.patch(`/bookings/${id}/checkin`).then((r) => r.data.booking);
export const checkOut = (id) => api.patch(`/bookings/${id}/checkout`).then((r) => r.data.booking);
export const providerBookings = (params) => api.get('/provider/bookings', { params }).then((r) => r.data.bookings);
