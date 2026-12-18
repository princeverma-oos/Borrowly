import api from './api';

export async function createBooking(payload) {
  const { data } = await api.post('/bookings', payload);
  return data;
}

export async function getMyBookings() {
  const { data } = await api.get('/bookings/my');
  return data;
}

export async function getBookingRequests() {
  const { data } = await api.get('/bookings/requests');
  return data;
}

export async function getBookingById(id) {
  const { data } = await api.get(`/bookings/${id}`);
  return data;
}

export async function acceptBooking(id) {
  const { data } = await api.patch(`/bookings/${id}/accept`);
  return data;
}

export async function rejectBooking(id) {
  const { data } = await api.patch(`/bookings/${id}/reject`);
  return data;
}

export async function cancelBooking(id) {
  const { data } = await api.patch(`/bookings/${id}/cancel`);
  return data;
}
